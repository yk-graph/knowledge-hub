import { afterAll, beforeAll, expect, test } from 'vitest'

import { createSuperAdmin } from '../users/create-super-admin'
import { cookieOf, newAddress, post, signIn } from '../../../utils/tests/sign-in'
import { db } from './db'

const { User } = db.orm.public

const admin = { name: 'Aiko Sato', email: 'auth@example.com', password: 'correct horse battery' }

beforeAll(async () => {
  expect(await createSuperAdmin(admin)).toEqual({ ok: true, email: admin.email })
})

afterAll(() => db.close())

test('gives the same answer to a wrong password and an unknown email', async () => {
  const wrongPassword = await signIn(admin.email, 'wrong password')
  const unknownEmail = await signIn('nobody@example.com', admin.password)

  expect(wrongPassword.status).toBe(401)
  expect(unknownEmail.status).toBe(401)
  expect(await unknownEmail.json()).toEqual(await wrongPassword.json())
})

test('refuses sign-up', async () => {
  const email = 'visitor@example.com'
  const response = await post(
    '/sign-up/email',
    { name: 'Visitor', email, password: 'a long password', isSuperAdmin: true },
    newAddress(),
  )

  expect(response.ok).toBe(false)
  expect(await User.where({ email }).first()).toBeNull()
})

test('refuses changes to the user from the browser', async () => {
  const headers = { Cookie: cookieOf(await signIn(admin.email, admin.password)) }

  expect((await post('/update-user', { name: 'Changed' }, headers)).status).toBe(404)
})

test('limits attempts from one address, whatever X-Forwarded-For says', async () => {
  const address = newAddress()
  const statuses = []
  for (let attempt = 1; attempt <= 4; attempt++) {
    const headers = { ...address, 'X-Forwarded-For': `198.51.100.${attempt}` }
    statuses.push((await signIn(admin.email, 'wrong password', headers)).status)
  }

  expect(statuses).toEqual([401, 401, 401, 429])
})
