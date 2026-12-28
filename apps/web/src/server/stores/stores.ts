import {
  storeErrorsOf,
  storeSchema,
  type StoreErrors,
  type StoreInput,
} from '../../validation/store'
import { db } from '../lib/db'
import { isUniqueViolation } from '../lib/errors'
import type { SignedInUser } from '../users/session'
import { assertOwner, findCompanyAccess } from './access'

export type StoreManager =
  | { status: 'not_invited' }
  | { status: 'invited' | 'expired'; email: string }
  | { status: 'joined'; names: string[] }

export type StoreSummary = { code: string; name: string; manager: StoreManager }

export type CompanyStores = { canAddStores: boolean; stores: StoreSummary[] }

type Errors = StoreErrors | { name?: undefined; code: 'taken'; timezone?: undefined }
type Result = { ok: true; code: string; name: string } | { ok: false; errors: Errors }

export const FIRST_CATEGORIES = [
  'Uncategorized',
  'Bar',
  'Cashier',
  'Kitchen',
  'Bakery',
  'Dishwashing',
  'Cleaning',
  'Swing',
]

const { Invitation, Store } = db.orm.public

export const listStores = async (
  user: SignedInUser | null,
  companyCode: string,
): Promise<CompanyStores | null> => {
  const access = await findCompanyAccess(user, companyCode)
  if (!access) return null

  const rows = await Store.where({ companyId: access.company.id })
    .orderBy([(store) => store.name.asc(), (store) => store.id.asc()])
    .include('memberships', (memberships) =>
      memberships
        .where({ role: 'manager', status: 'active' })
        .orderBy((membership) => membership.createdAt.asc())
        .include('user', (user) => user.select('name')),
    )
    .all()
  const stores = access.isOwner
    ? rows
    : rows.filter(({ id }) => access.managedStoreIds.includes(id))

  const invitations = await Invitation.where({
    companyId: access.company.id,
    role: 'manager',
    acceptedAt: null,
  })
    .orderBy((invitation) => invitation.expiresAt.desc())
    .all()

  const managerOf = (store: (typeof rows)[number]): StoreManager => {
    const names = store.memberships.flatMap(({ user }) => (user ? [user.name] : []))
    if (names.length > 0) return { status: 'joined', names }

    const invitation = invitations.find(({ storeId }) => storeId === store.id)
    if (!invitation) return { status: 'not_invited' }
    return {
      status: invitation.expiresAt > new Date() ? 'invited' : 'expired',
      email: invitation.email,
    }
  }

  return {
    canAddStores: access.isOwner,
    stores: stores.map((store) => ({
      code: store.code,
      name: store.name,
      manager: managerOf(store),
    })),
  }
}

export const checkStore = async (
  user: SignedInUser | null,
  companyCode: string,
  input: StoreInput,
): Promise<Result> => {
  const { company } = await assertOwner(user, companyCode)

  const parsed = storeSchema.safeParse(input)
  if (!parsed.success) return { ok: false, errors: storeErrorsOf(parsed.error) }

  const { name, code } = parsed.data
  if (await Store.where({ companyId: company.id, code }).first())
    return { ok: false, errors: { code: 'taken' } }
  return { ok: true, name, code }
}

export const createStore = async (
  user: SignedInUser | null,
  companyCode: string,
  input: StoreInput,
): Promise<Result> => {
  const { company } = await assertOwner(user, companyCode)

  const parsed = storeSchema.safeParse(input)
  if (!parsed.success) return { ok: false, errors: storeErrorsOf(parsed.error) }

  const { name, code, timezone } = parsed.data
  try {
    await db.transaction(async (tx) => {
      const store = await tx.orm.public.Store.create({
        companyId: company.id,
        name,
        code,
        timezone,
      })
      for (const [position, category] of FIRST_CATEGORIES.entries())
        await tx.orm.public.Category.create({
          storeId: store.id,
          name: category,
          position,
          isDefault: position === 0,
        })
    })
  } catch (error) {
    if (isUniqueViolation(error, 'stores_company_id_code_key'))
      return { ok: false, errors: { code: 'taken' } }
    throw error
  }
  return { ok: true, name, code }
}
