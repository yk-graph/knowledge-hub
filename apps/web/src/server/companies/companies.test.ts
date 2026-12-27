import { afterAll, beforeAll, expect, test } from 'vitest'

import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import type { SignedInUser } from '../users/session'
import { createCompany, getCompany, listCompanies } from './companies'

const { User, Company, Store, Membership } = db.orm.public

let superAdmin: SignedInUser
let owner: SignedInUser
let companyNumber = 0

const newCompany = async () => {
  const code = `company-${++companyNumber}`
  expect(await createCompany(superAdmin, { name: `Company ${companyNumber}`, code })).toEqual({
    ok: true,
    code,
  })
  const { id } = (await Company.where({ code }).first())!
  return { id, code }
}

beforeAll(async () => {
  const create = async (name: string, isSuperAdmin: boolean) => {
    const user = await User.create({ name, email: `${name}@companies.example`, isSuperAdmin })
    return { id: user.id, name, email: user.email, isSuperAdmin }
  }
  superAdmin = await create('admin', true)
  owner = await create('owner', false)
})

afterAll(() => db.close())

test('refuses signed-out visitors and users who are not super admins, even an owner', async () => {
  const { id, code } = await newCompany()
  await Membership.create({ userId: owner.id, companyId: id, role: 'owner' })

  for (const user of [null, owner]) {
    await expect(listCompanies(user)).rejects.toThrow(ForbiddenError)
    await expect(getCompany(user, code)).rejects.toThrow(ForbiddenError)
    await expect(createCompany(user, { name: 'New', code: 'new' })).rejects.toThrow(ForbiddenError)
  }
  expect(await Company.where({ code: 'new' }).first()).toBeNull()
})

test('lists companies by name with their stores and owners', async () => {
  const { id, code } = await newCompany()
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
  const { code } = await newCompany()

  expect(await createCompany(superAdmin, { name: ' ', code: 'valid' })).toEqual({
    ok: false,
    errors: { name: 'missing' },
  })
  expect(await createCompany(superAdmin, { name: 'Another', code })).toEqual({
    ok: false,
    errors: { code: 'taken' },
  })
})

test.each(['', 'C-Market', 'c_market', '-market', 'c--market', 'a-code-of-17-char'])(
  'refuses the company code "%s"',
  async (code) => {
    expect(await createCompany(superAdmin, { name: 'C Market', code })).toEqual({
      ok: false,
      errors: { code: 'format' },
    })
  },
)
