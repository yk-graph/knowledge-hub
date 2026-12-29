import { afterAll, beforeAll, expect, test } from 'vitest'

import { endLink, newCompany, newUser } from '../../../utils/tests/company'
import { signIn } from '../../../utils/tests/sign-in'
import { db } from '../lib/db'
import { acceptInvitation, createInvitedAccount, findInvitation } from './accept'
import { newLink } from './link'

const { Invitation, Membership, User } = db.orm.public

let company: Awaited<ReturnType<typeof newCompany>>
let store: { id: number }
let number = 0

const account = { name: 'Maya Chen', password: 'correct horse battery' }

const invite = async (
  role: 'owner' | 'manager' | 'employee',
  email = `invited-${++number}@example.com`,
) => {
  const { url, tokenHash, expiresAt } = newLink()
  const { id } = await Invitation.create({
    email,
    role,
    tokenHash,
    expiresAt,
    companyId: company.id,
    storeId: role === 'owner' ? null : store.id,
    invitedBy: company.superAdmin.id,
  })
  return { id, email, token: url.split('/').at(-1)! }
}

const membershipsOf = async (email: string) => {
  const user = await User.where({ email }).first()
  return user ? Membership.where({ userId: user.id }).all() : []
}

beforeAll(async () => {
  company = await newCompany('joining')
  store = await company.addStore('main')
})

afterAll(() => db.close())

test.each(['owner', 'manager', 'employee'] as const)(
  'creates the account of an invited %s, who can sign in',
  async (role) => {
    const { email, token } = await invite(role)
    const storeCode = role === 'owner' ? null : 'main'
    expect(await findInvitation(token)).toEqual({
      email,
      role,
      companyName: 'Company joining',
      storeName: role === 'owner' ? null : 'Store main',
      hasAccount: false,
    })

    expect(await createInvitedAccount(token, account)).toEqual({
      ok: true,
      email,
      joined: { role, companyCode: 'joining', storeCode },
    })

    expect(await membershipsOf(email)).toMatchObject([
      { role, status: 'active', companyId: company.id, storeId: storeCode && store.id },
    ])
    expect((await signIn(email, account.password)).status).toBe(200)
  },
)

test('works once', async () => {
  const { email, token } = await invite('employee')
  await createInvitedAccount(token, account)
  const user = (await User.where({ email }).first())!

  expect(await findInvitation(token)).toBeNull()
  const refused = { ok: false, error: 'link_invalid' }
  expect(await createInvitedAccount(token, account)).toEqual(refused)
  expect(await acceptInvitation(user, token)).toEqual(refused)
})

test('creates one account when the form is sent twice at the same moment', async () => {
  const { email, token } = await invite('manager')

  const results = await Promise.all([
    createInvitedAccount(token, account),
    createInvitedAccount(token, account),
  ])

  expect(results.map(({ ok }) => ok).toSorted()).toEqual([false, true])
  expect(await membershipsOf(email)).toHaveLength(1)
})

test('refuses an expired and an unknown link', async () => {
  const { id, email, token } = await invite('employee')
  await endLink(id)

  for (const link of [token, 'unknown', '']) {
    expect(await findInvitation(link)).toBeNull()
    expect(await createInvitedAccount(link, account)).toEqual({ ok: false, error: 'link_invalid' })
  }
  expect(await User.where({ email }).first()).toBeNull()
})

test('refuses an empty name and a short password', async () => {
  const { email, token } = await invite('employee')

  expect(await createInvitedAccount(token, { name: ' ', password: 'short' })).toEqual({
    ok: false,
    error: 'input_invalid',
    errors: { name: 'missing', password: 'password_length' },
  })
  expect(await User.where({ email }).first()).toBeNull()
})

test('adds a membership to an existing account, and only to the invited one', async () => {
  const maya = await newUser('maya')
  const { token } = await invite('manager', maya.email)
  expect(await findInvitation(token)).toMatchObject({ hasAccount: true })
  expect(await createInvitedAccount(token, account)).toEqual({ ok: false, error: 'has_account' })

  const refused = { ok: false, error: 'other_account' }
  expect(await acceptInvitation(null, token)).toEqual(refused)
  expect(await acceptInvitation(await newUser('leo'), token)).toEqual(refused)

  expect(await acceptInvitation(maya, token)).toEqual({
    ok: true,
    joined: { role: 'manager', companyCode: 'joining', storeCode: 'main' },
  })
  expect(await membershipsOf(maya.email)).toMatchObject([{ role: 'manager', status: 'active' }])
})

test('opens the store again to someone who was removed, in the new role', async () => {
  const person = await company.person('employee', store.id)
  await Membership.where({ id: person.membershipId }).updateFirst({
    status: 'disabled',
    endedAt: new Date(),
  })
  const { token } = await invite('manager', person.email)

  expect(await acceptInvitation(person, token)).toMatchObject({ ok: true })

  expect(await membershipsOf(person.email)).toMatchObject([
    { id: person.membershipId, role: 'manager', status: 'active', endedAt: null },
  ])
})
