import { afterAll, beforeAll, expect, test } from 'vitest'

import { newCompany, newUser } from '../../../test/factories/company'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import {
  assertManager,
  assertOwner,
  findCompanyAccess,
  findStoreAccess,
  listManagedCompanies,
} from './access'

let company: Awaited<ReturnType<typeof newCompany>>
let other: Awaited<ReturnType<typeof newCompany>>
let main: { id: number }
let downtown: { id: number }

beforeAll(async () => {
  company = await newCompany('access')
  other = await newCompany('access-other')
  main = await company.addStore('main')
  downtown = await company.addStore('downtown')
  await other.addStore('main')
})

afterAll(() => db.close())

test('opens every store to the owner and super admins, and only their own to managers', async () => {
  const owner = await company.person('owner')
  const manager = await company.person('manager', main.id)

  for (const user of [owner, company.superAdmin])
    for (const store of ['main', 'downtown'])
      expect(await findStoreAccess(user, 'access', store)).toMatchObject({ isOwner: true })

  expect(await findStoreAccess(manager, 'access', 'main')).toMatchObject({ isOwner: false })
  expect(await findStoreAccess(manager, 'access', 'downtown')).toBeNull()
  await expect(assertOwner(manager, 'access')).rejects.toThrow(ForbiddenError)
})

test('refuses signed-out visitors, employees, and people of another company', async () => {
  const strangers = [
    null,
    await newUser('nobody'),
    await company.person('employee', main.id),
    await other.person('owner'),
  ]

  for (const user of strangers) {
    expect(await findCompanyAccess(user, 'access')).toBeNull()
    expect(await findStoreAccess(user, 'access', 'main')).toBeNull()
    await expect(assertOwner(user, 'access')).rejects.toThrow(ForbiddenError)
    await expect(assertManager(user, 'access', 'main')).rejects.toThrow(ForbiddenError)
  }
})

test('closes at once when the membership is disabled', async () => {
  const people = [await company.person('owner'), await company.person('manager', downtown.id)]

  for (const person of people) {
    expect(await findStoreAccess(person, 'access', 'downtown')).not.toBeNull()
    await db.orm.public.Membership.where({ id: person.membershipId }).updateFirst({
      status: 'disabled',
    })
    expect(await findStoreAccess(person, 'access', 'downtown')).toBeNull()
    expect(await listManagedCompanies(person)).toEqual([])
  }
})

test('knows no store or company that does not exist', async () => {
  expect(await findCompanyAccess(company.superAdmin, 'unknown')).toBeNull()
  expect(await findStoreAccess(company.superAdmin, 'access', 'unknown')).toBeNull()
})

test('lists the companies a person manages, without the ones they only work at', async () => {
  const person = await company.person('manager', main.id)
  await company.join(person, 'manager', downtown.id)
  const otherStore = await db.orm.public.Store.where({ companyId: other.id }).first()
  await other.join(person, 'employee', otherStore!.id)

  expect(await listManagedCompanies(person)).toEqual([{ code: 'access', name: 'Company access' }])
})
