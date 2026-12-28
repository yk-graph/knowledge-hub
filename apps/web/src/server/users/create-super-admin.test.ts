import { afterAll, beforeAll, expect, test } from 'vitest'

import { db } from '../lib/db'
import { createSuperAdmin } from './create-super-admin'

const admin = { name: 'Aiko Sato', email: 'aiko@example.com', password: 'correct horse battery' }

beforeAll(async () => {
  expect(await createSuperAdmin(admin)).toEqual({ ok: true, email: admin.email })
})

afterAll(() => db.close())

test.each([
  ['an existing email', { ...admin, email: ' AIKO@example.com ' }, 'email_taken'],
  ['an empty name', { ...admin, name: ' ' }, 'name_missing'],
  ['a bad email', { ...admin, email: 'aiko' }, 'email_invalid'],
  [
    'a short password',
    { ...admin, email: 'new@example.com', password: '1234567' },
    'password_length',
  ],
])('refuses a super admin with %s', async (_case, input, error) => {
  expect(await createSuperAdmin(input)).toEqual({ ok: false, error })
})
