import {
  contactMessageSchema,
  contactNameSchema,
  contactTopicSchema,
  type ContactTopic,
} from '../../validation/contact'
import { emailSchema } from '../../validation/email'
import { escapeHtml } from '../lib/escape-html'
import { MailError, sendMail, type Mail } from '../lib/mail'
import { allowMessage } from './limit'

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
  | { ok: false; error: 'too_many' | 'mail_failed' }

const subjects: Record<ContactTopic, string> = {
  start: 'Wants to start',
  question: 'Question',
  problem: 'Trouble with the app or login',
  other: 'Something else',
}

const contactMail = (
  to: string,
  input: { name: string; email: string; topic: ContactTopic; message: string },
): Mail => {
  const { name, email, topic, message } = input
  return {
    to,
    replyTo: email,
    subject: `[KnowledgeHub] ${subjects[topic]}: ${name}`,
    text: `${name} <${email}>\n${subjects[topic]}\n\n${message}`,
    html: [
      `<p>${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;<br>${subjects[topic]}</p>`,
      `<p style="white-space: pre-wrap">${escapeHtml(message)}</p>`,
    ].join('\n'),
  }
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

  try {
    await sendMail(
      contactMail(to, {
        name: name.data,
        email: email.data,
        topic: topic.data,
        message: message.data,
      }),
    )
  } catch (error) {
    if (!(error instanceof MailError)) throw error
    console.error(error.message)
    return { ok: false, error: 'mail_failed' }
  }
  return { ok: true, topic: topic.data }
}
