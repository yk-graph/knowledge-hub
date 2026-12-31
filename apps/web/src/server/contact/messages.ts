import {
  contactMessageSchema,
  contactNameSchema,
  contactTopicSchema,
  type ContactTopic,
} from '../../validation/contact'
import { emailSchema } from '../../validation/email'
import { db } from '../lib/db'
import { MailError, sendMail, type Mail } from '../lib/mail'
import { allowMessage } from './limit'
import { automaticReply, contactMail } from './mail'

export type ContactInput = { name: string; email: string; topic: string; message: string }

type ContactErrors = {
  name?: 'missing' | 'too_long'
  email?: 'email_invalid'
  topic?: 'unknown'
  message?: 'missing' | 'too_long'
}

type Result =
  | { ok: true; topic: ContactTopic }
  | { ok: false; error: 'input_invalid'; errors: ContactErrors }
  | { ok: false; error: 'too_many' | 'not_stored' }

const { Inquiry } = db.orm.public

const REPLY_WINDOW_MS = 24 * 60 * 60 * 1000

const wroteRecently = (email: string, before: number) =>
  Inquiry.where({ email })
    .where((inquiry) => inquiry.id.lt(before))
    .where((inquiry) => inquiry.createdAt.gt(new Date(Date.now() - REPLY_WINDOW_MS)))
    .first()

const trySending = async (mail: Mail) => {
  try {
    await sendMail(mail)
  } catch (error) {
    console.error(error instanceof MailError ? error.message : 'An email could not be sent.')
  }
}

const sendMails = async (
  to: string,
  inquiry: ContactInput & { id: number; topic: ContactTopic },
) => {
  const reply = async () => {
    const answered = await wroteRecently(inquiry.email, inquiry.id).catch(() => true)
    if (answered) return
    await trySending(automaticReply(inquiry.email, to))
  }
  await Promise.all([trySending(contactMail(to, inquiry)), reply()])
}

export const sendContactMessage = async (
  to: string,
  visitor: string,
  input: ContactInput,
): Promise<Result> => {
  const name = contactNameSchema.safeParse(input.name)
  const email = emailSchema.safeParse(input.email)
  const topic = contactTopicSchema.safeParse(input.topic)
  const message = contactMessageSchema.safeParse(input.message)

  if (!name.success || !email.success || !topic.success || !message.success)
    return {
      ok: false,
      error: 'input_invalid',
      errors: {
        name: name.error?.issues[0]?.message as ContactErrors['name'],
        email: email.error && 'email_invalid',
        topic: topic.error && 'unknown',
        message: message.error?.issues[0]?.message as ContactErrors['message'],
      },
    }

  if (!allowMessage(visitor)) return { ok: false, error: 'too_many' }

  const values = {
    name: name.data,
    email: email.data,
    topic: topic.data,
    message: message.data,
  }

  let id: number
  try {
    id = (await Inquiry.create(values)).id
  } catch (error) {
    console.error(
      'An inquiry could not be stored:',
      error instanceof Error ? error.name : 'unknown',
    )
    return { ok: false, error: 'not_stored' }
  }

  await sendMails(to, { ...values, id })
  return { ok: true, topic: topic.data }
}
