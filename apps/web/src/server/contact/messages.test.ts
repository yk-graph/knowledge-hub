import { beforeEach, expect, test, vi } from 'vitest'

import { MailError, sendMail } from '../lib/mail'
import { allowMessage, forgetMessages } from './limit'
import { sendContactMessage } from './messages'

vi.mock('../lib/mail', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/mail')>()),
  sendMail: vi.fn(),
}))

const to = 'hello@example.com'
const input = {
  name: 'Alex Kim',
  email: 'Alex@Example.com',
  topic: 'start',
  message: 'C Market\r\n5 stores',
}

beforeEach(() => {
  forgetMessages()
  vi.mocked(sendMail).mockReset().mockResolvedValue()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

test('sends the message to the owner, who can reply to the sender', async () => {
  expect(await sendContactMessage(to, 'a', input)).toEqual({ ok: true, topic: 'start' })

  expect(sendMail).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      to,
      replyTo: 'alex@example.com',
      subject: '[KnowledgeHub] Wants to start: Alex Kim',
      text: expect.stringContaining('C Market\n5 stores'),
    }),
  )
})

test('escapes what the visitor wrote', async () => {
  await sendContactMessage(to, 'a', { ...input, name: '<b>Alex</b>', message: '<img src=x>' })

  const { html } = vi.mocked(sendMail).mock.calls[0]![0]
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
})

test('refuses the fourth message of a visitor within 10 minutes, but not of another', async () => {
  for (let count = 0; count < 3; count++)
    expect(await sendContactMessage(to, 'a', input)).toMatchObject({ ok: true })

  expect(await sendContactMessage(to, 'a', input)).toEqual({ ok: false, error: 'too_many' })
  expect(await sendContactMessage(to, 'b', input)).toMatchObject({ ok: true })
  expect(sendMail).toHaveBeenCalledTimes(4)
})

test('leaves most of the emails of a day for invitations', () => {
  const now = Date.now()
  for (let count = 0; count < 30; count++) expect(allowMessage(`visitor-${count}`, now)).toBe(true)

  expect(allowMessage('another', now)).toBe(false)
  expect(allowMessage('another', now + 24 * 60 * 60 * 1000)).toBe(true)
})

test('says so when the email cannot be sent', async () => {
  vi.mocked(sendMail).mockRejectedValue(new MailError('Resend could not be reached.'))

  expect(await sendContactMessage(to, 'a', input)).toEqual({ ok: false, error: 'mail_failed' })
  expect(console.error).toHaveBeenCalledExactlyOnceWith('Resend could not be reached.')
})
