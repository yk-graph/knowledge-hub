import { afterAll, beforeAll, expect, test } from 'vitest'

import { endLink, newCompany } from '../../../test/factories/company'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import { checkStore, createStore, FIRST_CATEGORIES, listStores } from './stores'

const { Category, Invitation, Store } = db.orm.public

let company: Awaited<ReturnType<typeof newCompany>>
let owner: Awaited<ReturnType<typeof company.person>>

const input = { name: 'Main Street', code: 'main-street', timezone: 'America/Vancouver' }

beforeAll(async () => {
  company = await newCompany('stores')
  owner = await company.person('owner')
})

afterAll(() => db.close())

test('lets the owner add a store with its first categories', async () => {
  expect(await createStore(owner, 'stores', input)).toEqual({
    ok: true,
    name: 'Main Street',
    code: 'main-street',
  })

  const store = await Store.where({ companyId: company.id, code: 'main-street' }).first()
  expect(store).toMatchObject({ name: 'Main Street', timezone: 'America/Vancouver' })
  const categories = await Category.where({ storeId: store!.id })
    .orderBy((category) => category.position.asc())
    .all()
  expect(categories.map(({ name }) => name)).toEqual(FIRST_CATEGORIES)
  expect(categories.filter(({ isDefault }) => isDefault).map(({ name }) => name)).toEqual([
    'Uncategorized',
  ])
})

test('refuses a taken, a reserved, and a badly formed code, before and when adding', async () => {
  await company.addStore('taken')

  for (const add of [checkStore, createStore]) {
    const errorsFor = async (code: string) => add(owner, 'stores', { ...input, code })
    expect(await errorsFor('taken')).toEqual({ ok: false, errors: { code: 'taken' } })
    expect(await errorsFor('settings')).toEqual({ ok: false, errors: { code: 'reserved' } })
    expect(await errorsFor('Main Street')).toEqual({ ok: false, errors: { code: 'format' } })
  }
})

test('allows the same code in another company', async () => {
  const other = await newCompany('stores-other')
  await company.addStore('shared')

  expect(await other.addStore('shared')).toMatchObject({ code: 'shared' })
})

test('lets nobody but the owner and super admins add a store', async () => {
  const { id } = await company.addStore('staffed')
  const other = await newCompany('stores-third')
  const people = [
    null,
    await company.person('manager', id),
    await company.person('employee', id),
    await other.person('owner'),
  ]

  for (const user of people)
    for (const add of [checkStore, createStore])
      await expect(add(user, 'stores', { ...input, code: 'refused' })).rejects.toThrow(
        ForbiddenError,
      )
  expect(await Store.where({ code: 'refused' }).first()).toBeNull()
})

test('shows who manages each store, or the state of the invitation', async () => {
  const listed = await newCompany('stores-listed')
  const ids: Record<string, number> = {}
  for (const code of ['a-joined', 'b-invited', 'c-expired', 'd-nobody'])
    ids[code] = (await listed.addStore(code)).id
  const manager = await listed.person('manager', ids['a-joined'])
  const invite = (code: string) =>
    Invitation.create({
      email: `${code}@example.com`,
      companyId: listed.id,
      storeId: ids[code],
      role: 'manager',
      invitedBy: listed.superAdmin.id,
      tokenHash: code,
      expiresAt: new Date(Date.now() + 60_000),
    })
  await invite('b-invited')
  await endLink((await invite('c-expired')).id)

  const forOwner = await listStores(await listed.person('owner'), 'stores-listed')
  expect(forOwner?.canAddStores).toBe(true)
  expect(forOwner?.stores.map((store) => store.manager)).toEqual([
    { status: 'joined', names: ['manager'] },
    { status: 'invited', email: 'b-invited@example.com' },
    { status: 'expired', email: 'c-expired@example.com' },
    { status: 'not_invited' },
  ])

  const forManager = await listStores(manager, 'stores-listed')
  expect(forManager?.canAddStores).toBe(false)
  expect(forManager?.stores.map(({ code }) => code)).toEqual(['a-joined'])
})

test('lists nothing for people without access', async () => {
  const other = await newCompany('stores-fourth')

  expect(await listStores(null, 'stores')).toBeNull()
  expect(await listStores(await other.person('owner'), 'stores')).toBeNull()
})
