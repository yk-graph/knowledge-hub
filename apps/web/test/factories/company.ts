import { randomUUID } from 'node:crypto'

import { db } from '@/server/lib/db'
import { createStore } from '@/server/stores/stores'
import type { SignedInUser } from '@/server/users/session'

const { Company, Invitation, Membership, Store, User } = db.orm.public

export const newUser = async (name: string, isSuperAdmin = false): Promise<SignedInUser> => {
  const { id, email } = await User.create({
    name,
    email: `${name}-${randomUUID()}@example.com`,
    isSuperAdmin,
  })
  return { id, name, email, isSuperAdmin }
}

export const newCompany = async (code: string) => {
  const company = await Company.create({ code, name: `Company ${code}` })
  const superAdmin = await newUser('admin', true)

  const addStore = async (storeCode: string) => {
    const input = { name: `Store ${storeCode}`, code: storeCode, timezone: 'America/Vancouver' }
    const result = await createStore(superAdmin, code, input)
    if (!result.ok) throw new Error(`Could not add the store "${storeCode}".`)
    return (await Store.where({ companyId: company.id, code: storeCode }).first())!
  }

  const join = async (
    user: SignedInUser,
    role: 'owner' | 'manager' | 'employee',
    storeId: number | null = null,
  ) => Membership.create({ userId: user.id, companyId: company.id, storeId, role })

  const person = async (role: 'owner' | 'manager' | 'employee', storeId: number | null = null) => {
    const user = await newUser(role)
    const membership = await join(user, role, storeId)
    return { ...user, membershipId: membership.id }
  }

  return { ...company, superAdmin, addStore, join, person }
}

export const endLink = (id: string) =>
  Invitation.where({ id }).updateFirst({ expiresAt: new Date(Date.now() - 1) })
