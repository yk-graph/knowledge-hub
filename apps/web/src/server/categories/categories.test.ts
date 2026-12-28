import { afterAll, beforeAll, expect, test } from 'vitest'

import { newCompany } from '../../../test/factories/company'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import { FIRST_CATEGORIES } from '../stores/stores'
import { addCategory, deleteCategory, listCategories, renameCategory } from './categories'

const { Category, KnowledgeItem, KnowledgeVersion } = db.orm.public

let company: Awaited<ReturnType<typeof newCompany>>
let manager: Awaited<ReturnType<typeof company.person>>
let storeNumber = 0
let itemNumber = 0

const newStore = async () => {
  const code = `store-${++storeNumber}`
  const { id } = await company.addStore(code)
  await company.join(manager, 'manager', id)
  const categories = (await listCategories(manager, 'categories', code))!
  const idOf = (name: string) => categories.find((category) => category.name === name)!.id
  return { id, code, idOf }
}

const addItem = async (storeId: number, categoryId: string, status: 'active' | 'draft') => {
  const item = await KnowledgeItem.create({
    id: `categories_store_${String(++itemNumber).padStart(4, '0')}`,
    storeId,
    categoryId,
    createdBy: manager.id,
  })
  if (status === 'draft') return
  const version = await KnowledgeVersion.create({
    itemId: item.id,
    title: 'Mop the floor',
    createdBy: manager.id,
    status: 'active',
    versionNo: 1,
    publishedAt: new Date(),
  })
  await KnowledgeItem.where({ id: item.id }).updateFirst({
    status: 'active',
    currentVersionId: version.id,
  })
}

beforeAll(async () => {
  company = await newCompany('categories')
  manager = await company.person('manager', (await company.addStore('first')).id)
})

afterAll(() => db.close())

test('adds a category at the end and renames it', async () => {
  const { code } = await newStore()

  expect(await addCategory(manager, 'categories', code, ' Patio ')).toEqual({
    ok: true,
    name: 'Patio',
  })
  const added = (await listCategories(manager, 'categories', code))!.at(-1)!
  expect(added).toMatchObject({ name: 'Patio', isDefault: false, itemCount: 0 })

  expect(await renameCategory(manager, 'categories', code, added.id, 'Terrace')).toEqual({
    ok: true,
    name: 'Terrace',
  })
  expect((await listCategories(manager, 'categories', code))!.map(({ name }) => name)).toEqual([
    ...FIRST_CATEGORIES,
    'Terrace',
  ])
})

test('refuses an empty, a long, and a taken name, whatever its case', async () => {
  const { code, idOf } = await newStore()
  const swing = idOf('Swing')

  for (const [name, error] of [
    [' ', 'missing'],
    ['a'.repeat(41), 'too_long'],
    ['kitchen', 'taken'],
  ]) {
    expect(await addCategory(manager, 'categories', code, name)).toEqual({ ok: false, error })
    expect(await renameCategory(manager, 'categories', code, swing, name)).toEqual({
      ok: false,
      error,
    })
  }
  expect(await renameCategory(manager, 'categories', code, swing, 'SWING')).toMatchObject({
    ok: true,
  })
})

test('keeps one of two categories added with the same name at the same moment', async () => {
  const { code } = await newStore()

  const results = await Promise.all([
    addCategory(manager, 'categories', code, 'Patio'),
    addCategory(manager, 'categories', code, 'patio'),
  ])

  expect(results.map(({ ok }) => ok).toSorted()).toEqual([false, true])
})

test('moves the items of a deleted category to Uncategorized', async () => {
  const { id, code, idOf } = await newStore()
  await addItem(id, idOf('Swing'), 'active')
  await addItem(id, idOf('Swing'), 'active')
  await addItem(id, idOf('Swing'), 'draft')
  const swing = (await listCategories(manager, 'categories', code))!.at(-1)
  expect(swing).toMatchObject({ name: 'Swing', itemCount: 2 })

  expect(await deleteCategory(manager, 'categories', code, idOf('Swing'))).toEqual({
    ok: true,
    name: 'Swing',
  })

  const categories = (await listCategories(manager, 'categories', code))!
  expect(categories.map(({ name }) => name)).toEqual(FIRST_CATEGORIES.slice(0, -1))
  expect(categories[0]).toMatchObject({ name: 'Uncategorized', itemCount: 2 })
  expect(await KnowledgeItem.where({ categoryId: idOf('Uncategorized') }).all()).toHaveLength(3)
})

test('never renames or deletes Uncategorized', async () => {
  const { code, idOf } = await newStore()
  const id = idOf('Uncategorized')
  const refused = { ok: false, error: 'not_found' }

  expect(await renameCategory(manager, 'categories', code, id, 'Other')).toEqual(refused)
  expect(await deleteCategory(manager, 'categories', code, id)).toEqual(refused)
})

test('refuses a category of another store', async () => {
  const mine = await newStore()
  const { id } = await company.addStore('not-mine')
  const theirs = (await Category.where({ storeId: id, name: 'Bar' }).first())!
  const refused = { ok: false, error: 'not_found' }

  expect(await renameCategory(manager, 'categories', mine.code, theirs.id, 'Mine')).toEqual(refused)
  expect(await deleteCategory(manager, 'categories', mine.code, theirs.id)).toEqual(refused)
})

test('refuses people who do not manage the store', async () => {
  const { id, code, idOf } = await newStore()
  const elsewhere = await company.addStore('elsewhere')
  const other = await newCompany('categories-other')
  const people = [
    null,
    await company.person('employee', id),
    await company.person('manager', elsewhere.id),
    await other.person('owner'),
  ]

  for (const user of people) {
    expect(await listCategories(user, 'categories', code)).toBeNull()
    for (const change of [
      () => addCategory(user, 'categories', code, 'Patio'),
      () => renameCategory(user, 'categories', code, idOf('Bar'), 'Patio'),
      () => deleteCategory(user, 'categories', code, idOf('Bar')),
    ])
      await expect(change()).rejects.toThrow(ForbiddenError)
  }
})
