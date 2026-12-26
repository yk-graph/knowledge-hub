import { afterAll, beforeAll, expect, test } from 'vitest'

import { db } from './db'

const { User, Company, Store, Membership, Invitation, Category, KnowledgeItem, KnowledgeVersion } =
  db.orm.public

const createStore = async (name: string) => {
  const company = await Company.create({ name: `${name} company` })
  const store = await Store.create({ companyId: company.id, name, timezone: 'America/Vancouver' })
  const category = await Category.create({
    storeId: store.id,
    name: 'Uncategorized',
    position: 0,
    isDefault: true,
  })
  return { companyId: company.id, storeId: store.id, categoryId: category.id }
}

const createItem = async () => {
  const item = await KnowledgeItem.create({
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
  main = await createStore('Main Street')
  other = await createStore('Downtown')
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
