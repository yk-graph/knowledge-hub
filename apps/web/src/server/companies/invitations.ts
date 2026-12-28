import { emailSchema } from '../../validation/email'
import { newLink } from '../invitations/link'
import { ownerInvitationMail } from '../invitations/mail'
import { db } from '../lib/db'
import { MailError, sendMail } from '../lib/mail'
import { assertSuperAdmin } from '../users/permissions'
import type { SignedInUser } from '../users/session'

type Result =
  | { ok: true; email: string }
  | {
      ok: false
      error:
        'email_invalid' | 'company_not_found' | 'already_joined' | 'not_invited' | 'mail_failed'
    }

const sendInvitation = async (
  user: SignedInUser,
  code: string,
  newEmail: string | null,
): Promise<Result> => {
  try {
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

      const { url, tokenHash, expiresAt } = newLink()
      await open.deleteAll()
      await Invitation.create({
        email,
        companyId: company.id,
        role: 'owner',
        invitedBy: user.id,
        tokenHash,
        expiresAt,
      })
      await sendMail(ownerInvitationMail({ to: email, companyName: company.name, link: url }))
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

  const email = emailSchema.safeParse(input)
  if (!email.success) return { ok: false, error: 'email_invalid' }
  return sendInvitation(user, code, email.data)
}

export const resendOwnerInvitation = async (
  user: SignedInUser | null,
  code: string,
): Promise<Result> => {
  assertSuperAdmin(user)
  return sendInvitation(user, code, null)
}
