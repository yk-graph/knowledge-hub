import { afterAll, beforeAll, expect, test } from 'vitest'

import { db } from './db'

const { User, Company, Store, Membership, Invitation, Category, KnowledgeItem, KnowledgeVersion } =
  db.orm.public

const createStore = async (companyCode: string, code: string) => {
  const company = await Company.create({ code: companyCode, name: companyCode })
  const store = await Store.create({
    companyId: company.id,
    code,
    name: code,
    timezone: 'America/Vancouver',
  })
  const category = await Category.create({
    storeId: store.id,
    name: 'Uncategorized',
    position: 0,
    isDefault: true,
  })
  return { companyId: company.id, storeId: store.id, categoryId: category.id }
}

let itemNumber = 0

const nextItemId = () => `cmarket_main-st_${String(++itemNumber).padStart(4, '0')}`

const createItem = async () => {
  const item = await KnowledgeItem.create({
    id: nextItemId(),
    storeId: main.storeId,
    categoryId: main.categoryId,
    createdBy: userId,
  })
  const version = await KnowledgeVersion.create({
    itemId: item.id,
    title: 'Kitchen opening',
    createdBy: userId,
    status: 'active',
    versionNo: 1,
    publishedAt: new Date(),
  })
  return { itemId: item.id, versionId: version.id }
}

const violates = (constraint: string) =>
  expect.objectContaining({ message: expect.stringContaining(constraint) })

let userId: string
let main: Awaited<ReturnType<typeof createStore>>
let other: Awaited<ReturnType<typeof createStore>>

beforeAll(async () => {
  const user = await User.create({ email: 'tanaka@example.com', name: 'Tanaka' })
  userId = user.id
  main = await createStore('cmarket', 'main-st')
  other = await createStore('blenz', 'downtown')
})

afterAll(() => db.close())

test('refuses a second active version of the same knowledge', async () => {
  const { itemId } = await createItem()

  await expect(
    KnowledgeVersion.create({
      itemId,
      title: 'Kitchen opening',
      createdBy: userId,
      status: 'active',
      versionNo: 2,
      publishedAt: new Date(),
    }),
  ).rejects.toEqual(violates('knowledge_versions_one_active'))
})

test('refuses active knowledge without a current version', async () => {
  const { itemId } = await createItem()

  await expect(
    KnowledgeItem.where({ id: itemId }).updateFirst({ status: 'active' }),
  ).rejects.toEqual(violates('knowledge_items_active_has_version'))
})

test("refuses another item's version as the current one", async () => {
  const { itemId } = await createItem()
  const { versionId } = await createItem()

  await expect(
    KnowledgeItem.where({ id: itemId }).updateFirst({
      status: 'active',
      currentVersionId: versionId,
    }),
  ).rejects.toEqual(violates('knowledge_items_current_version_id_id_fkey'))
})

test('refuses a published version without a number and date', async () => {
  const { itemId } = await createItem()

  await expect(
    KnowledgeVersion.create({ itemId, title: 'Rice', createdBy: userId, status: 'archived' }),
  ).rejects.toEqual(violates('knowledge_versions_published'))
})

test("refuses another store's category", async () => {
  await expect(
    KnowledgeItem.create({
      id: nextItemId(),
      storeId: main.storeId,
      categoryId: other.categoryId,
      createdBy: userId,
    }),
  ).rejects.toEqual(violates('knowledge_items_category_id_store_id_fkey'))
})

test('refuses a second default category in a store', async () => {
  await expect(
    Category.create({ storeId: main.storeId, name: 'Bar', position: 1, isDefault: true }),
  ).rejects.toEqual(violates('categories_one_default'))
})

test('refuses a membership whose role and store do not match', async () => {
  await expect(
    Membership.create({ userId, companyId: main.companyId, role: 'manager' }),
  ).rejects.toEqual(violates('memberships_owner_has_no_store'))
})

test("refuses a membership in another company's store", async () => {
  await expect(
    Membership.create({
      userId,
      companyId: main.companyId,
      storeId: other.storeId,
      role: 'employee',
    }),
  ).rejects.toEqual(violates('memberships_store_id_company_id_fkey'))
})

test('allows one membership per store and one per company for owners', async () => {
  const employee = {
    userId,
    companyId: main.companyId,
    storeId: main.storeId,
    role: 'employee',
  } as const
  const owner = { userId, companyId: other.companyId, role: 'owner' } as const

  await Membership.create(employee)
  await Membership.create(owner)

  await expect(Membership.create(employee)).rejects.toEqual(
    violates('memberships_user_id_store_id_key'),
  )
  await expect(Membership.create(owner)).rejects.toEqual(violates('memberships_one_owner'))
})

test('refuses a super admin invitation that names a company', async () => {
  await expect(
    Invitation.create({
      email: 'sato@example.com',
      companyId: main.companyId,
      role: 'super_admin',
      invitedBy: userId,
      tokenHash: 'hash',
      expiresAt: new Date(),
    }),
  ).rejects.toEqual(violates('invitations_super_admin_has_no_company'))
})

test('gives users an 8-character ID', () => {
  expect(userId).toMatch(/^[\w-]{8}$/)
})

test('refuses a company code that is already taken', async () => {
  await expect(Company.create({ code: 'cmarket', name: 'Another' })).rejects.toEqual(
    violates('companies_code_key'),
  )
})

test('refuses the same store code in one company, but not in another', async () => {
  const store = { code: 'downtown', name: 'Downtown', timezone: 'America/Vancouver' }

  await Store.create({ ...store, companyId: main.companyId })

  await expect(Store.create({ ...store, companyId: main.companyId })).rejects.toEqual(
    violates('stores_company_id_code_key'),
  )
})

test.each(['Main', 'main_st', '-main', 'main street', 'a-code-of-17-char'])(
  'refuses the store code "%s"',
  async (code) => {
    await expect(
      Store.create({ code, companyId: main.companyId, name: code, timezone: 'America/Vancouver' }),
    ).rejects.toEqual(violates('stores_code_format'))
  },
)

test.each(['cmarket_main-st_1', 'cmarket_main-st_10000', 'cmarket_0001'])(
  'refuses the knowledge ID "%s"',
  async (id) => {
    await expect(
      KnowledgeItem.create({
        id,
        storeId: main.storeId,
        categoryId: main.categoryId,
        createdBy: userId,
      }),
    ).rejects.toEqual(violates('knowledge_items_id_format'))
  },
)
