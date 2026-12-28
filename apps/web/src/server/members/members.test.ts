import { afterAll, beforeAll, expect, test } from 'vitest'

import { newCompany } from '../../../test/factories/company'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import { listMembers, removeMember } from './members'

const { Invitation, Membership } = db.orm.public

let company: Awaited<ReturnType<typeof newCompany>>
let owner: Awaited<ReturnType<typeof company.person>>
let main: { id: number }
let downtown: { id: number }

beforeAll(async () => {
  company = await newCompany('members')
  owner = await company.person('owner')
  main = await company.addStore('main')
  downtown = await company.addStore('downtown')
})

afterAll(() => db.close())

test('lists managers, staff, and open invitations of one store', async () => {
  const { id } = await company.addStore('listed')
  const manager = await company.person('manager', id)
  const employee = await company.person('employee', id)
  const invite = (email: string, role: 'manager' | 'employee', expiresAt: Date) =>
    Invitation.create({
      email,
      role,
      expiresAt,
      companyId: company.id,
      storeId: id,
      invitedBy: owner.id,
      tokenHash: email,
    })
  const soon = new Date(Date.now() + 60_000)
  await invite('leo@example.com', 'manager', soon)
  await invite('ana@example.com', 'employee', soon)
  await invite('tom@example.com', 'employee', new Date(Date.now() - 1))

  const members = (await listMembers(manager, 'members', 'listed'))!

  expect(members.canManageManagers).toBe(false)
  expect(members.managers).toMatchObject([
    { status: 'joined', email: manager.email, isYou: true },
    { status: 'invited', email: 'leo@example.com' },
  ])
  expect(members.staff).toMatchObject([
    { status: 'joined', email: employee.email, isYou: false },
    { status: 'invited', email: 'ana@example.com' },
    { status: 'expired', email: 'tom@example.com' },
  ])
  expect((await listMembers(owner, 'members', 'listed'))?.canManageManagers).toBe(true)
})

test('removes an employee from one store and keeps their other stores', async () => {
  const manager = await company.person('manager', main.id)
  const employee = await company.person('employee', main.id)
  const elsewhere = await company.join(employee, 'employee', downtown.id)

  expect(await removeMember(manager, 'members', 'main', employee.membershipId)).toEqual({
    ok: true,
    name: 'employee',
  })

  const removed = await Membership.where({ id: employee.membershipId }).first()
  expect(removed).toMatchObject({ status: 'disabled', endedAt: expect.any(Date) })
  expect(await Membership.where({ id: elsewhere.id }).first()).toMatchObject({ status: 'active' })
  expect(await removeMember(manager, 'members', 'main', employee.membershipId)).toEqual({
    ok: false,
    error: 'not_found',
  })
})

test('lets only the owner remove a manager', async () => {
  const [first, second] = [
    await company.person('manager', main.id),
    await company.person('manager', main.id),
  ]

  for (const { membershipId } of [first, second])
    await expect(removeMember(first, 'members', 'main', membershipId)).rejects.toThrow(
      ForbiddenError,
    )
  expect(await removeMember(owner, 'members', 'main', second.membershipId)).toMatchObject({
    ok: true,
  })
})

test('refuses a member of another store, and the owner', async () => {
  const manager = await company.person('manager', main.id)
  const theirs = await company.person('employee', downtown.id)
  const refused = { ok: false, error: 'not_found' }

  expect(await removeMember(manager, 'members', 'main', theirs.membershipId)).toEqual(refused)
  expect(await removeMember(manager, 'members', 'main', owner.membershipId)).toEqual(refused)
})

test('refuses people who do not manage the store', async () => {
  const employee = await company.person('employee', main.id)
  const other = await newCompany('members-other')
  const people = [
    null,
    employee,
    await company.person('manager', downtown.id),
    await other.person('owner'),
  ]

  for (const user of people) {
    expect(await listMembers(user, 'members', 'main')).toBeNull()
    await expect(removeMember(user, 'members', 'main', employee.membershipId)).rejects.toThrow(
      ForbiddenError,
    )
  }
})
