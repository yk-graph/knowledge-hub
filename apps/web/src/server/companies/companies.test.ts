import { afterAll, beforeAll, expect, test } from 'vitest'

import { newCompany, newUser } from '../../../utils/tests/company'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import type { SignedInUser } from '../users/session'
import { createCompany, getCompany, listCompanies } from './companies'

const { Company, Store } = db.orm.public

let superAdmin: SignedInUser
let owner: SignedInUser

beforeAll(async () => {
  superAdmin = await newUser('admin', true)
  owner = await newUser('owner')
})

afterAll(() => db.close())

test('refuses signed-out visitors and users who are not super admins, even an owner', async () => {
  const { code, join } = await newCompany('owners-refused')
  await join(owner, 'owner')

  for (const user of [null, owner]) {
    await expect(listCompanies(user)).rejects.toThrow(ForbiddenError)
    await expect(getCompany(user, code)).rejects.toThrow(ForbiddenError)
    await expect(createCompany(user, { name: 'New', code: 'new' })).rejects.toThrow(ForbiddenError)
  }
  expect(await Company.where({ code: 'new' }).first()).toBeNull()
})

test('creates a company without stores or an owner', async () => {
  expect(await createCompany(superAdmin, { name: 'Created', code: 'created' })).toEqual({
    ok: true,
    code: 'created',
  })
  expect(await getCompany(superAdmin, 'created')).toMatchObject({
    name: 'Created',
    owner: { status: 'not_invited' },
    stores: [],
  })
})

test('lists companies by name with their stores and owners', async () => {
  const { id, code } = await newCompany('two-stores')
  const store = { companyId: id, timezone: 'America/Vancouver' }
  await Store.create({ ...store, code: 'main-st', name: 'Main Street' })
  await Store.create({ ...store, code: 'downtown', name: 'Downtown' })

  const companies = await listCompanies(superAdmin)

  expect(companies.map(({ name }) => name)).toEqual(
    companies.map(({ name }) => name).toSorted((a, b) => a.localeCompare(b)),
  )
  expect(companies.find((company) => company.code === code)).toMatchObject({
    storeCount: 2,
    owner: { status: 'not_invited' },
  })
  expect((await getCompany(superAdmin, code))?.stores.map((s) => s.code)).toEqual([
    'downtown',
    'main-st',
  ])
})

test('finds no company for an unknown code', async () => {
  expect(await getCompany(superAdmin, 'unknown')).toBeNull()
})

test('refuses a code the app uses in its own addresses', async () => {
  expect(await createCompany(superAdmin, { name: 'Admin', code: 'admin' })).toEqual({
    ok: false,
    errors: { code: 'reserved' },
  })
  expect(await Company.where({ code: 'admin' }).first()).toBeNull()
})

test('refuses an empty name and a code that is taken', async () => {
  const { code } = await newCompany('taken')

  expect(await createCompany(superAdmin, { name: ' ', code: 'valid' })).toEqual({
    ok: false,
    errors: { name: 'missing' },
  })
  expect(await createCompany(superAdmin, { name: 'Another', code })).toEqual({
    ok: false,
    errors: { code: 'taken' },
  })
})
