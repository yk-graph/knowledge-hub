'use server'

import { headers } from 'next/headers'

import { contactEmail } from '@/lib/contact-email'
import { sendContactMessage } from '@/server/contact/messages'

const text = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

const fieldErrors = {
  name: { missing: 'Enter your name.', too_long: 'Use up to 80 characters.' },
  email: { email_invalid: 'Enter an email address, such as owner@example.com.' },
  topic: { unknown: 'Choose what it is about.' },
  message: { missing: 'Write a message.', too_long: 'Use up to 400 characters.' },
}

const sendErrors = {
  too_many: 'Too many messages. Try again later, or write to the email address on this page.',
  mail_failed: 'Your message could not be sent. Write to the email address on this page instead.',
}

export type ContactResult =
  | { ok: true; href: string }
  | {
      ok: false
      message?: string
      errors?: { name?: string; email?: string; topic?: string; message?: string }
    }

export const sendContactAction = async (form: FormData): Promise<ContactResult> => {
  const input = {
    name: text(form, 'name'),
    email: text(form, 'email'),
    topic: text(form, 'topic'),
    message: text(form, 'message'),
  }
  if (text(form, 'website')) return { ok: true, href: '/contact/thanks/other' }

  const visitor = (await headers()).get('cf-connecting-ip') ?? 'unknown'
  const result = await sendContactMessage(contactEmail(), visitor, input)
  if (result.ok) return { ok: true, href: `/contact/thanks/${result.topic}` }
  if (result.error !== 'input_invalid') return { ok: false, message: sendErrors[result.error] }

  const { name, email, topic, message } = result.errors
  return {
    ok: false,
    errors: {
      name: name && fieldErrors.name[name],
      email: email && fieldErrors.email[email],
      topic: topic && fieldErrors.topic[topic],
      message: message && fieldErrors.message[message],
    },
  }
}
