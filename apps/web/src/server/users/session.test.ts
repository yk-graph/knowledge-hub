import { afterAll, beforeAll, expect, test } from 'vitest'

import { cookieOf, newAddress, post, signIn } from '../../../utils/tests/sign-in'
import { db } from '../lib/db'
import { createSuperAdmin } from './create-super-admin'
import { getSignedInUser } from './session'

const admin = { name: 'Aiko Sato', email: 'session@example.com', password: 'correct horse battery' }

beforeAll(async () => {
  expect(await createSuperAdmin(admin)).toEqual({ ok: true, email: admin.email })
})

afterAll(() => db.close())

test('signs in with the right password, whatever the case of the email', async () => {
  const response = await signIn('Session@Example.com', admin.password)

  expect(response.status).toBe(200)
  expect(await getSignedInUser(new Headers({ Cookie: cookieOf(response) }))).toEqual({
    id: expect.stringMatching(/^[\w-]{8}$/),
    name: admin.name,
    email: admin.email,
    isSuperAdmin: true,
  })
})

test('has no signed-in user without a cookie, or with a changed one', async () => {
  const cookie = cookieOf(await signIn(admin.email, admin.password))

  expect(await getSignedInUser(new Headers())).toBeNull()
  expect(await getSignedInUser(new Headers({ Cookie: cookie.replace(/=./, '=_') }))).toBeNull()
})

test('ends the session when signing out', async () => {
  const headers = { Cookie: cookieOf(await signIn(admin.email, admin.password)) }

  expect((await post('/sign-out', {}, { ...headers, ...newAddress() })).status).toBe(200)

  expect(await getSignedInUser(new Headers(headers))).toBeNull()
})
