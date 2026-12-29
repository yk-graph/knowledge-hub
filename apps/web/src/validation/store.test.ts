import { expect, test } from 'vitest'

import { storeErrorsOf, storeSchema } from './store'

const store = { name: 'Main Street', code: 'main-street', timezone: 'America/Vancouver' }

const errorsFor = (input: object) => {
  const { error } = storeSchema.safeParse({ ...store, ...input })
  return error && storeErrorsOf(error)
}

test('accepts a store and trims it', () => {
  expect(storeSchema.parse({ ...store, name: ' Main Street ', code: ' main-street ' })).toEqual(
    store,
  )
})

test('refuses a code the app uses in its own addresses', () => {
  expect(errorsFor({ code: 'settings' })).toEqual({ code: 'reserved' })
})

test('refuses a name with two spaces in a row', () => {
  expect(errorsFor({ name: 'Main  Street' })).toEqual({ name: 'spaces' })
})

test('reports every field at once', () => {
  expect(errorsFor({ name: '', code: 'Main Street', timezone: 'Mars/Base' })).toEqual({
    name: 'missing',
    code: 'format',
    timezone: 'unknown',
  })
})
