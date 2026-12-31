import type { ContactTopic } from '../../validation/contact'
import { escapeHtml } from '../lib/escape-html'
import type { Mail } from '../lib/mail'

const subjects: Record<ContactTopic, string> = {
  start: 'Wants to start',
  question: 'Question',
  problem: 'Trouble with the app or login',
  other: 'Something else',
}

export const contactMail = (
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

const replyTexts = [
  'Thank you for contacting KnowledgeHub.',
  'We received your message and will get back to you by email. Please give us a little time.',
  'If you did not write to us, you can ignore this email.',
]

export const automaticReply = (to: string, replyTo: string): Mail => ({
  to,
  replyTo,
  subject: 'We received your message',
  text: replyTexts.join('\n\n'),
  html: replyTexts.map((text) => `<p>${text}</p>`).join('\n'),
})
