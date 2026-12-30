'use server'

import { refresh } from 'next/cache'

import { currentUser } from '@/lib/session'
import { addCategory, deleteCategory, renameCategory } from '@/server/categories/categories'
import { listChangedError } from '@/lib/error-messages'

const errors = {
  missing: 'Enter a name.',
  too_long: 'Use up to 40 characters.',
  taken: 'This store already has a category with this name.',
  not_found: listChangedError,
}

export type CategoryResult = { ok: true; done: string } | { ok: false; message: string }

type Place = { company: string; store: string }

export const addCategoryAction = async (
  { company, store }: Place,
  name: string,
): Promise<CategoryResult> => {
  const result = await addCategory(
    await currentUser(),
    String(company),
    String(store),
    String(name),
  )
  if (!result.ok) return { ok: false, message: errors[result.error] }
  refresh()
  return { ok: true, done: `${result.name} added` }
}

export const renameCategoryAction = async (
  { company, store }: Place,
  id: string,
  name: string,
): Promise<CategoryResult> => {
  const result = await renameCategory(
    await currentUser(),
    String(company),
    String(store),
    String(id),
    String(name),
  )
  if (!result.ok) return { ok: false, message: errors[result.error] }
  refresh()
  return { ok: true, done: `Renamed to ${result.name}` }
}

export const deleteCategoryAction = async (
  { company, store }: Place,
  id: string,
): Promise<CategoryResult> => {
  const result = await deleteCategory(
    await currentUser(),
    String(company),
    String(store),
    String(id),
  )
  if (!result.ok) return { ok: false, message: errors[result.error] }
  refresh()
  return { ok: true, done: `${result.name} deleted` }
}
