import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import { assertManager, findStoreAccess } from '../stores/access'
import type { SignedInUser } from '../users/session'

export type StoreRole = 'manager' | 'employee'

export type Member =
  | { status: 'joined'; id: string; name: string; email: string; isYou: boolean }
  | { status: 'invited' | 'expired'; id: string; email: string; expiresAt: Date }

export type StoreMembers = { canManageManagers: boolean; managers: Member[]; staff: Member[] }

type RemoveResult = { ok: true; name: string } | { ok: false; error: 'not_found' }

const { Invitation, Membership } = db.orm.public

export const listMembers = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
): Promise<StoreMembers | null> => {
  const access = await findStoreAccess(user, companyCode, storeCode)
  if (!access) return null

  const [memberships, invitations] = await Promise.all([
    Membership.where({ storeId: access.store.id, status: 'active' })
      .orderBy((membership) => membership.createdAt.asc())
      .include('user', (user) => user.select('id', 'name', 'email'))
      .all(),
    Invitation.where({ storeId: access.store.id, acceptedAt: null })
      .orderBy((invitation) => invitation.createdAt.asc())
      .all(),
  ])

  const withRole = (role: StoreRole): Member[] => [
    ...memberships.flatMap((membership): Member[] =>
      membership.role === role && membership.user
        ? [
            {
              status: 'joined',
              id: membership.id,
              name: membership.user.name,
              email: membership.user.email,
              isYou: membership.user.id === user?.id,
            },
          ]
        : [],
    ),
    ...invitations
      .filter((invitation) => invitation.role === role)
      .map(({ id, email, expiresAt }): Member => ({
        status: expiresAt > new Date() ? 'invited' : 'expired',
        id,
        email,
        expiresAt,
      })),
  ]

  return {
    canManageManagers: access.isOwner,
    managers: withRole('manager'),
    staff: withRole('employee'),
  }
}

export const removeMember = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
  membershipId: string,
): Promise<RemoveResult> => {
  const access = await assertManager(user, companyCode, storeCode)

  const membership = await Membership.where({
    id: membershipId,
    storeId: access.store.id,
    status: 'active',
  })
    .include('user', (user) => user.select('name'))
    .first()
  if (!membership?.user) return { ok: false, error: 'not_found' }
  if (membership.role !== 'employee' && !access.isOwner)
    throw new ForbiddenError('Only owners can remove managers.')

  await Membership.where({ id: membership.id }).updateFirst({
    status: 'disabled',
    endedAt: new Date(),
  })
  return { ok: true, name: membership.user.name }
}
