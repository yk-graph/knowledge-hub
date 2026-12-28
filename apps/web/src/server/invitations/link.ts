import { createHash, randomBytes } from 'node:crypto'

export const LINK_DAYS = 7
const DAY_MS = 24 * 60 * 60 * 1000

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export const newLink = () => {
  const token = randomBytes(32).toString('base64url')
  return {
    url: new URL(`/invitations/${token}`, process.env.APP_URL).toString(),
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + LINK_DAYS * DAY_MS),
  }
}
