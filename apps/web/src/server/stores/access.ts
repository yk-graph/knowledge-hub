import { and } from '@prisma/orm-postgres/orm-client'

import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import type { SignedInUser } from '../users/session'

const { Company, Membership, Store } = db.orm.public

export type CompanyAccess = {
  company: { id: number; code: string; name: string }
  isOwner: boolean
  managedStoreIds: number[]
}

export type StoreAccess = CompanyAccess & {
  store: { id: number; code: string; name: string; timezone: string }
}

export const findCompanyAccess = async (
  user: SignedInUser | null,
  companyCode: string,
): Promise<CompanyAccess | null> => {
  if (!user) return null
  const company = await Company.select('id', 'code', 'name').where({ code: companyCode }).first()
  if (!company) return null
  if (user.isSuperAdmin) return { company, isOwner: true, managedStoreIds: [] }

  const memberships = await Membership.where({
    userId: user.id,
    companyId: company.id,
    status: 'active',
  }).all()
  const isOwner = memberships.some(({ role }) => role === 'owner')
  const managedStoreIds = memberships.flatMap(({ role, storeId }) =>
    role === 'manager' && storeId !== null ? [storeId] : [],
  )
  if (!isOwner && managedStoreIds.length === 0) return null
  return { company, isOwner, managedStoreIds }
}

export const findStoreAccess = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
): Promise<StoreAccess | null> => {
  const access = await findCompanyAccess(user, companyCode)
  if (!access) return null

  const store = await Store.select('id', 'code', 'name', 'timezone')
    .where({ companyId: access.company.id, code: storeCode })
    .first()
  if (!store) return null
  if (!access.isOwner && !access.managedStoreIds.includes(store.id)) return null
  return { ...access, store }
}

export const assertOwner = async (user: SignedInUser | null, companyCode: string) => {
  const access = await findCompanyAccess(user, companyCode)
  if (!access?.isOwner) throw new ForbiddenError('Only owners can do this.')
  return access
}

export const assertManager = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
) => {
  const access = await findStoreAccess(user, companyCode, storeCode)
  if (!access) throw new ForbiddenError('Only managers of this store can do this.')
  return access
}

export const listManagedCompanies = async (
  user: SignedInUser,
): Promise<{ code: string; name: string }[]> =>
  Company.select('code', 'name')
    .where((company) =>
      company.memberships.some((membership) =>
        and(
          membership.userId.eq(user.id),
          membership.status.eq('active'),
          membership.role.in(['owner', 'manager']),
        ),
      ),
    )
    .orderBy((company) => company.name.asc())
    .all()
