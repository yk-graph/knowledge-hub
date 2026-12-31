import { randomUUID } from 'node:crypto'

import { afterAll, beforeEach, expect, test, vi } from 'vitest'

import { db } from '../lib/db'
import { MailError, sendMail } from '../lib/mail'
import { allowMessage, forgetMessages } from './limit'
import { sendContactMessage, type ContactInput } from './messages'

vi.mock('../lib/mail', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/mail')>()),
  sendMail: vi.fn(),
}))

const { Inquiry } = db.orm.public

const to = 'hello@example.com'
const message = {
  name: 'Alex Kim',
  topic: 'start',
  message: 'C Market\r\n5 stores',
}

let email: string
let input: ContactInput

beforeEach(() => {
  email = `alex-${randomUUID()}@example.com`
  input = { ...message, email }
  forgetMessages()
  vi.mocked(sendMail).mockReset().mockResolvedValue()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterAll(() => db.close())

const stored = () => Inquiry.where({ email }).all()

const mailsTo = (address: string) =>
  vi
    .mocked(sendMail)
    .mock.calls.map(([mail]) => mail)
    .filter((mail) => mail.to === address)

test('stores the message', async () => {
  expect(await sendContactMessage(to, 'a', input)).toEqual({ ok: true, topic: 'start' })

  expect(await stored()).toEqual([
    expect.objectContaining({
      name: 'Alex Kim',
      email,
      topic: 'start',
      message: 'C Market\n5 stores',
      answeredAt: null,
    }),
  ])
})

test('sends the message to the owner, who can reply to the sender', async () => {
  await sendContactMessage(to, 'a', input)

  expect(mailsTo(to)).toEqual([
    expect.objectContaining({
      replyTo: email,
      subject: '[KnowledgeHub] Wants to start: Alex Kim',
      text: expect.stringContaining('C Market\n5 stores'),
    }),
  ])
})

test('replies to the sender without anything they typed', async () => {
  await sendContactMessage(to, 'a', input)

  const [reply, ...others] = mailsTo(email)
  expect(others).toEqual([])
  expect(reply).toMatchObject({ replyTo: to, subject: 'We received your message' })
  expect(JSON.stringify([reply!.subject, reply!.text, reply!.html])).not.toMatch(
    /Alex|C Market|5 stores/i,
  )
})

test('replies once in 24 hours to an address, but stores and forwards every message', async () => {
  await sendContactMessage(to, 'a', input)
  await sendContactMessage(to, 'b', { ...input, email: email.toUpperCase() })

  expect(mailsTo(email)).toHaveLength(1)
  expect(mailsTo(to)).toHaveLength(2)
  expect(await stored()).toHaveLength(2)

  const yesterday = new Date(Date.now() - 25 * 60 * 60 * 1000)
  await Inquiry.where({ email }).updateAll({ createdAt: yesterday })
  await sendContactMessage(to, 'c', input)
  expect(mailsTo(email)).toHaveLength(2)
})

test('escapes what the visitor wrote', async () => {
  await sendContactMessage(to, 'a', { ...input, name: '<b>Alex</b>', message: '<img src=x>' })

  const { html } = mailsTo(to)[0]!
  expect(html).toContain('&lt;b&gt;Alex&lt;/b&gt;')
  expect(html).toContain('&lt;img src=x&gt;')
  expect(html).not.toMatch(/<(b|img)\b(?!r)/)
})

test('says what is wrong with each field, and sends nothing', async () => {
  const wrong = { name: ' ', email: 'alex', topic: 'spam', message: 'a'.repeat(401) }

  expect(await sendContactMessage(to, 'a', wrong)).toEqual({
    ok: false,
    error: 'input_invalid',
    errors: { name: 'missing', email: 'email_invalid', topic: 'unknown', message: 'too_long' },
  })
  expect(sendMail).not.toHaveBeenCalled()
  expect(await Inquiry.where({ email: wrong.email }).all()).toEqual([])
})

test('refuses the fourth message of a visitor within 10 minutes, but not of another', async () => {
  for (let count = 0; count < 3; count++)
    expect(await sendContactMessage(to, 'a', input)).toMatchObject({ ok: true })

  expect(await sendContactMessage(to, 'a', input)).toEqual({ ok: false, error: 'too_many' })
  expect(await sendContactMessage(to, 'b', input)).toMatchObject({ ok: true })
  expect(await stored()).toHaveLength(4)
})

test('leaves most of the emails of a day for invitations', () => {
  const now = Date.now()
  for (let count = 0; count < 20; count++) expect(allowMessage(`visitor-${count}`, now)).toBe(true)

  expect(allowMessage('another', now)).toBe(false)
  expect(allowMessage('another', now + 24 * 60 * 60 * 1000)).toBe(true)
})

test('keeps the message when no email can be sent', async () => {
  vi.mocked(sendMail).mockRejectedValue(new MailError('Resend could not be reached.'))

  expect(await sendContactMessage(to, 'a', input)).toEqual({ ok: true, topic: 'start' })
  expect(await stored()).toHaveLength(1)
  expect(vi.mocked(console.error).mock.calls).toEqual([
    ['Resend could not be reached.'],
    ['Resend could not be reached.'],
  ])
})

test('sends nothing when the message cannot be stored', async () => {
  const broken = { ...input, message: 'C Market\0' }

  expect(await sendContactMessage(to, 'a', broken)).toEqual({ ok: false, error: 'not_stored' })
  expect(sendMail).not.toHaveBeenCalled()
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toMatch(/alex|C Market/i)
})
