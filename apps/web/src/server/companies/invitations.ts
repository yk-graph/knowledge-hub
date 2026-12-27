import { createHash, randomBytes } from 'node:crypto'

import { db } from '../lib/db'
import { isEmail, normalizeEmail } from '../lib/email'
import { MailError, sendMail } from '../lib/mail'
import { assertSuperAdmin } from '../users/permissions'
import type { SignedInUser } from '../users/session'
import { ownerInvitationMail } from './invitation-mail'

const LINK_DAYS = 7
const DAY_MS = 24 * 60 * 60 * 1000

type Result =
  | { ok: true; email: string }
  | {
      ok: false
      error:
        'email_invalid' | 'company_not_found' | 'already_joined' | 'not_invited' | 'mail_failed'
    }

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

const sendInvitation = async (
  user: SignedInUser,
  code: string,
  newEmail: string | null,
): Promise<Result> => {
  try {
    // The email is sent inside the transaction, so a failed email leaves the earlier link working.
    return await db.transaction<Result>(async (tx) => {
      const { Company, Invitation, Membership } = tx.orm.public

      const company = await Company.where({ code }).forUpdate().first()
      if (!company) return { ok: false, error: 'company_not_found' }

      const owner = await Membership.where({
        companyId: company.id,
        role: 'owner',
        status: 'active',
      }).first()
      if (owner) return { ok: false, error: 'already_joined' }

      const open = Invitation.where({ companyId: company.id, role: 'owner', acceptedAt: null })
      const email = newEmail ?? (await open.first())?.email
      if (!email) return { ok: false, error: 'not_invited' }

      const token = randomBytes(32).toString('base64url')
      await open.deleteAll()
      await Invitation.create({
        email,
        companyId: company.id,
        role: 'owner',
        invitedBy: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + LINK_DAYS * DAY_MS),
      })
      await sendMail(
        ownerInvitationMail({
          to: email,
          companyName: company.name,
          link: new URL(`/invitations/${token}`, process.env.APP_URL).toString(),
          days: LINK_DAYS,
        }),
      )
      return { ok: true, email }
    })
  } catch (error) {
    if (!(error instanceof MailError)) throw error
    console.error(error.message)
    return { ok: false, error: 'mail_failed' }
  }
}

export const inviteOwner = async (
  user: SignedInUser | null,
  code: string,
  input: string,
): Promise<Result> => {
  assertSuperAdmin(user)

  const email = normalizeEmail(input)
  if (!isEmail(email)) return { ok: false, error: 'email_invalid' }
  return sendInvitation(user, code, email)
}

export const resendOwnerInvitation = async (
  user: SignedInUser | null,
  code: string,
): Promise<Result> => {
  assertSuperAdmin(user)
  return sendInvitation(user, code, null)
}
