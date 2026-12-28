'use server'

import { currentUser } from '@/lib/session'
import { checkStore, createStore } from '@/server/stores/stores'
import type { StoreInput } from '@/validation/store'

const nameErrors = { missing: 'Enter the store name.', too_long: 'Use up to 80 characters.' }

const codeErrors = {
  format: () =>
    'Use lowercase letters, numbers, and single hyphens between them, up to 16 characters.',
  reserved: (code: string) =>
    `KnowledgeHub uses “${code}” in its own addresses. Choose another code.`,
  taken: () => 'Another store of your company already uses this code.',
}

export type StoreResult =
  | { ok: true; name: string; code: string }
  | { ok: false; errors: { name?: string; code?: string; timezone?: string } }

const save =
  (work: typeof createStore) =>
  async (companyCode: string, input: StoreInput): Promise<StoreResult> => {
    const store = {
      name: String(input.name),
      code: String(input.code),
      timezone: String(input.timezone),
    }
    const result = await work(await currentUser(), String(companyCode), store)
    if (result.ok) return result

    const { name, code, timezone } = result.errors
    return {
      ok: false,
      errors: {
        name: name && nameErrors[name],
        code: code && codeErrors[code](store.code.trim()),
        timezone: timezone && 'Choose a time zone from the list.',
      },
    }
  }

export const checkStoreAction = async (companyCode: string, input: StoreInput) =>
  save(checkStore)(companyCode, input)

export const createStoreAction = async (companyCode: string, input: StoreInput) =>
  save(createStore)(companyCode, input)
