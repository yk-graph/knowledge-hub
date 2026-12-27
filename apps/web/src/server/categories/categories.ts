import {
  categoryNameErrorOf,
  categoryNameSchema,
  type CategoryNameError,
} from '../../validation/category'
import { db } from '../lib/db'
import { assertManager, findStoreAccess } from '../stores/access'
import type { SignedInUser } from '../users/session'

export type CategorySummary = { id: string; name: string; isDefault: boolean; itemCount: number }

type NameResult =
  { ok: true; name: string } | { ok: false; error: CategoryNameError | 'taken' | 'not_found' }
type DeleteResult = { ok: true; name: string } | { ok: false; error: 'not_found' }
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

const { Category } = db.orm.public

export const listCategories = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
): Promise<CategorySummary[] | null> => {
  const access = await findStoreAccess(user, companyCode, storeCode)
  if (!access) return null

  const categories = await Category.where({ storeId: access.store.id })
    .orderBy([(category) => category.position.asc(), (category) => category.name.asc()])
    .include('items', (items) => items.where({ status: 'active' }).count())
    .all()
  return categories.map(({ id, name, isDefault, items }) => ({
    id,
    name,
    isDefault,
    itemCount: items,
  }))
}

const lockCategories = async (tx: Transaction, storeId: number) => {
  await tx.orm.public.Store.where({ id: storeId }).forNoKeyUpdate().first()
  return tx.orm.public.Category.where({ storeId }).all()
}

const isTaken = (categories: { id: string; name: string }[], name: string, ownId?: string) =>
  categories.some(
    (category) => category.id !== ownId && category.name.toLowerCase() === name.toLowerCase(),
  )

export const addCategory = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
  input: string,
): Promise<NameResult> => {
  const { store } = await assertManager(user, companyCode, storeCode)

  const parsed = categoryNameSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: categoryNameErrorOf(parsed.error) }

  return db.transaction<NameResult>(async (tx) => {
    const categories = await lockCategories(tx, store.id)
    if (isTaken(categories, parsed.data)) return { ok: false, error: 'taken' }

    await tx.orm.public.Category.create({
      storeId: store.id,
      name: parsed.data,
      position: Math.max(...categories.map(({ position }) => position), -1) + 1,
    })
    return { ok: true, name: parsed.data }
  })
}

export const renameCategory = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
  id: string,
  input: string,
): Promise<NameResult> => {
  const { store } = await assertManager(user, companyCode, storeCode)

  const parsed = categoryNameSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: categoryNameErrorOf(parsed.error) }

  return db.transaction<NameResult>(async (tx) => {
    const categories = await lockCategories(tx, store.id)
    const category = categories.find((category) => category.id === id)
    if (!category || category.isDefault) return { ok: false, error: 'not_found' }
    if (isTaken(categories, parsed.data, id)) return { ok: false, error: 'taken' }

    await tx.orm.public.Category.where({ id }).updateFirst({ name: parsed.data })
    return { ok: true, name: parsed.data }
  })
}

export const deleteCategory = async (
  user: SignedInUser | null,
  companyCode: string,
  storeCode: string,
  id: string,
): Promise<DeleteResult> => {
  const { store } = await assertManager(user, companyCode, storeCode)

  return db.transaction<DeleteResult>(async (tx) => {
    const { Category, KnowledgeItem } = tx.orm.public
    const categories = await lockCategories(tx, store.id)
    const fallback = categories.find(({ isDefault }) => isDefault)
    const category = await Category.where({ id, storeId: store.id, isDefault: false })
      .forUpdate()
      .first()
    if (!category || !fallback) return { ok: false, error: 'not_found' }

    await KnowledgeItem.where({ categoryId: id, storeId: store.id }).updateAll({
      categoryId: fallback.id,
    })
    await Category.where({ id }).deleteAll()
    return { ok: true, name: category.name }
  })
}
