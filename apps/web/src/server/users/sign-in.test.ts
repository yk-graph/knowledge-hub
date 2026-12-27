import { afterAll, beforeAll, expect, test } from 'vitest'

import { auth } from '../lib/auth'
import { db } from '../lib/db'
import { createSuperAdmin } from './create-super-admin'
import { getSignedInUser } from './session'

const { User } = db.orm.public

const admin = { name: 'Aiko Sato', email: 'aiko@example.com', password: 'correct horse battery' }

const post = (path: string, body: object, headers: Record<string, string>) =>
  auth.handler(
    new Request(`${process.env.APP_URL}/api/auth${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: process.env.APP_URL!,
        ...headers,
      },
      body: JSON.stringify(body),
    }),
  )

let lastAddress = 0
const newAddress = () => ({ 'CF-Connecting-IP': `203.0.113.${++lastAddress}` })

const signIn = (email: string, password: string, headers: Record<string, string> = newAddress()) =>
  post('/sign-in/email', { email, password }, headers)

const cookieOf = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ')

beforeAll(async () => {
  expect(await createSuperAdmin(admin)).toEqual({ ok: true, email: admin.email })
})

afterAll(() => db.close())

test('signs in with the right password, whatever the case of the email', async () => {
  const response = await signIn('Aiko@Example.com', admin.password)

  expect(response.status).toBe(200)
  expect(await getSignedInUser(new Headers({ Cookie: cookieOf(response) }))).toEqual({
    id: expect.stringMatching(/^[\w-]{8}$/),
    name: admin.name,
    email: admin.email,
    isSuperAdmin: true,
  })
})

test('gives the same answer to a wrong password and an unknown email', async () => {
  const wrongPassword = await signIn(admin.email, 'wrong password')
  const unknownEmail = await signIn('nobody@example.com', admin.password)

  expect(wrongPassword.status).toBe(401)
  expect(unknownEmail.status).toBe(401)
  expect(await unknownEmail.json()).toEqual(await wrongPassword.json())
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
