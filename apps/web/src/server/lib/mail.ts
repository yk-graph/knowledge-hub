export type Mail = { to: string; replyTo?: string; subject: string; text: string; html: string }

export class MailError extends Error {
  override name = 'MailError'
}

const TIMEOUT_MS = 10_000

export const sendMail = async ({ to, replyTo, ...content }: Mail) => {
  const { RESEND_API_KEY, MAIL_FROM } = process.env
  if (!RESEND_API_KEY || !MAIL_FROM)
    throw new MailError('RESEND_API_KEY and MAIL_FROM must be set to send email.')

  let response: Response
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: MAIL_FROM, to: [to], reply_to: replyTo, ...content }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch (error) {
    throw new MailError('Resend could not be reached.', { cause: error })
  }

  if (!response.ok) {
    const { name } = await response.json().catch(() => ({ name: 'unknown' }))
    throw new MailError(`Resend refused the email: ${response.status} ${name}`)
  }
}
