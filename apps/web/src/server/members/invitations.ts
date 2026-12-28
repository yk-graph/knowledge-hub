import { emailSchema } from '../../validation/email'
import { newLink } from '../invitations/link'
import { memberInvitationMail } from '../invitations/mail'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import { MailError, sendMail } from '../lib/mail'
import { assertManager, type StoreAccess } from '../stores/access'
import type { SignedInUser } from '../users/session'
import type { StoreRole } from './members'

type Result =
  | { ok: true; email: string }
  | {
      ok: false
      error:
        | 'email_invalid'
        | 'already_joined'
        | 'is_owner'
        | 'invited_as_manager'
        | 'not_found'
        | 'mail_failed'
    }
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

const assertCanInvite = (access: StoreAccess, role: string) => {
  if (role !== 'employee' && !access.isOwner)
    throw new ForbiddenError('Only owners can invite managers.')
}

const reportMailError = async (work: Promise<Result>): Promise<Result> => {
  try {
    return await work
  } catch (error) {
    if (!(error instanceof MailError)) throw error
    console.error(error.message)
    return { ok: false, error: 'mail_failed' }
  }
}

const replaceInvitation = async (
  tx: Transaction,
  user: SignedInUser,
  { company, store }: StoreAccess,
  email: string,
  role: StoreRole,
): Promise<Result> => {
  const { Invitation } = tx.orm.public
  const { url, tokenHash, expiresAt } = newLink()

  await Invitation.where({ storeId: store.id, email, acceptedAt: null }).deleteAll()
  await Invitation.create({
    email,
    companyId: company.id,
    storeId: store.id,
    role,
    invitedBy: user.id,
    tokenHash,
    expiresAt,
  })
  await sendMail(
    memberInvitationMail({
      to: email,
      link: url,
      companyName: company.name,
      storeName: store.name,
      role,
    }),
  )
  return { ok: true, email }
}

const lockStore = (tx: Transaction, storeId: number) =>
  tx.orm.public.Store.where({ id: storeId }).forNoKeyUpdate().first()

export const inviteMember = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
  role: StoreRole,
  input: string,
): Promise<Result> => {
  const access = await assertManager(user, companyCode, storeCode)
  assertCanInvite(access, role)

  const parsed = emailSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'email_invalid' }
  const email = parsed.data

  return reportMailError(
    db.transaction<Result>(async (tx) => {
      const { Invitation, Membership, User } = tx.orm.public
      await lockStore(tx, access.store.id)

      const invitee = await User.where({ email }).first()
      const memberships = invitee
        ? await Membership.where({
            userId: invitee.id,
            companyId: access.company.id,
            status: 'active',
          }).all()
        : []
      if (memberships.some((membership) => membership.role === 'owner'))
        return { ok: false, error: 'is_owner' }
      if (memberships.some(({ storeId }) => storeId === access.store.id))
        return { ok: false, error: 'already_joined' }

      const asManager = await Invitation.where({
        storeId: access.store.id,
        email,
        role: 'manager',
        acceptedAt: null,
      }).first()
      if (asManager && !access.isOwner) return { ok: false, error: 'invited_as_manager' }

      return replaceInvitation(tx, user!, access, email, role)
    }),
  )
}

export const resendInvitation = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
  invitationId: string,
): Promise<Result> => {
  const access = await assertManager(user, companyCode, storeCode)

  return reportMailError(
    db.transaction<Result>(async (tx) => {
      await lockStore(tx, access.store.id)
      const invitation = await tx.orm.public.Invitation.where({
        id: invitationId,
        storeId: access.store.id,
        acceptedAt: null,
      }).first()
      if (!invitation) return { ok: false, error: 'not_found' }
      assertCanInvite(access, invitation.role)

      const role = invitation.role === 'manager' ? 'manager' : 'employee'
      return replaceInvitation(tx, user!, access, invitation.email, role)
    }),
  )
}
