import { hashPassword } from 'better-auth/crypto'

import {
  accountErrorsOf,
  accountSchema,
  type AccountErrors,
  type AccountInput,
} from '../../validation/account'
import { db } from '../lib/db'
import { isUniqueViolation } from '../lib/errors'
import type { SignedInUser } from '../users/session'
import { hashToken } from './link'

type JoinRole = 'owner' | 'manager' | 'employee'

export type OpenInvitation = {
  email: string
  role: JoinRole
  companyName: string
  storeName: string | null
  hasAccount: boolean
}

export type Joined = { role: JoinRole; companyCode: string; storeCode: string | null }

type CreateResult =
  | { ok: true; email: string; joined: Joined }
  | { ok: false; error: 'link_invalid' | 'has_account' }
  | { ok: false; error: 'input_invalid'; errors: AccountErrors }
type AcceptResult =
  { ok: true; joined: Joined } | { ok: false; error: 'link_invalid' | 'other_account' }
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]
type Models = Transaction['orm']['public']

const findOpen = async ({ Invitation }: Pick<Models, 'Invitation'>, token: string) => {
  const invitation = await Invitation.where({ tokenHash: hashToken(token), acceptedAt: null })
    .where((invitation) => invitation.expiresAt.gt(new Date()))
    .include('company', (company) => company.select('id', 'code', 'name'))
    .include('store', (store) => store.select('id', 'code', 'name'))
    .first()
  if (!invitation?.company || invitation.role === 'super_admin') return null
  return { ...invitation, company: invitation.company, role: invitation.role as JoinRole }
}

type Open = NonNullable<Awaited<ReturnType<typeof findOpen>>>

const lockOpen = async (tx: Transaction, token: string) => {
  const { Company, Store } = tx.orm.public
  const found = await findOpen(tx.orm.public, token)
  if (!found) return null

  if (found.store) await Store.where({ id: found.store.id }).forNoKeyUpdate().first()
  else await Company.where({ id: found.company.id }).forNoKeyUpdate().first()
  return findOpen(tx.orm.public, token)
}

const join = async (tx: Transaction, invitation: Open, userId: string): Promise<Joined> => {
  const { Invitation, Membership } = tx.orm.public
  const { company, store, role } = invitation
  const place = { userId, companyId: company.id, storeId: store?.id ?? null }

  const earlier = await Membership.where(place).first()
  if (earlier)
    await Membership.where({ id: earlier.id }).updateFirst({
      role,
      status: 'active',
      endedAt: null,
    })
  else await Membership.create({ ...place, role })

  await Invitation.where({ id: invitation.id }).updateFirst({ acceptedAt: new Date() })
  return { role, companyCode: company.code, storeCode: store?.code ?? null }
}

export const findInvitation = async (token: string): Promise<OpenInvitation | null> => {
  const invitation = await findOpen(db.orm.public, token)
  if (!invitation) return null

  const { email, role, company, store } = invitation
  return {
    email,
    role,
    companyName: company.name,
    storeName: store?.name ?? null,
    hasAccount: (await db.orm.public.User.where({ email }).first()) !== null,
  }
}

export const createInvitedAccount = async (
  token: string,
  input: AccountInput,
): Promise<CreateResult> => {
  if (!(await findOpen(db.orm.public, token))) return { ok: false, error: 'link_invalid' }

  const parsed = accountSchema.safeParse(input)
  if (!parsed.success)
    return { ok: false, error: 'input_invalid', errors: accountErrorsOf(parsed.error) }
  const { name } = parsed.data
  const password = await hashPassword(parsed.data.password)

  try {
    return await db.transaction<CreateResult>(async (tx) => {
      const { Account, User } = tx.orm.public
      const invitation = await lockOpen(tx, token)
      if (!invitation) return { ok: false, error: 'link_invalid' }

      const { email } = invitation
      const user = await User.create({ name, email, emailVerified: true })
      await Account.create({
        userId: user.id,
        providerId: 'credential',
        accountId: user.id,
        password,
      })
      return { ok: true, email, joined: await join(tx, invitation, user.id) }
    })
  } catch (error) {
    if (isUniqueViolation(error, 'users_email_key')) return { ok: false, error: 'has_account' }
    throw error
  }
}

export const acceptInvitation = async (
  user: SignedInUser | null,
  token: string,
): Promise<AcceptResult> =>
  db.transaction<AcceptResult>(async (tx) => {
    const invitation = await lockOpen(tx, token)
    if (!invitation) return { ok: false, error: 'link_invalid' }
    if (user?.email !== invitation.email) return { ok: false, error: 'other_account' }
    return { ok: true, joined: await join(tx, invitation, user.id) }
  })
