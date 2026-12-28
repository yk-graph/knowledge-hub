import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'

import { endLink, newCompany } from '../../../test/factories/company'
import { hashToken } from '../invitations/link'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import { MailError, sendMail } from '../lib/mail'
import { inviteMember, resendInvitation } from './invitations'
import { removeMember } from './members'

vi.mock('../lib/mail', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/mail')>()),
  sendMail: vi.fn(),
}))

const { Invitation } = db.orm.public

let company: Awaited<ReturnType<typeof newCompany>>
let owner: Awaited<ReturnType<typeof company.person>>
let manager: Awaited<ReturnType<typeof company.person>>
let main: { id: number }

const invitationsTo = (email: string) => Invitation.where({ storeId: main.id, email }).all()

const lastToken = () =>
  vi
    .mocked(sendMail)
    .mock.calls.at(-1)![0]
    .text.match(/\/invitations\/([\w-]+)/)![1]

beforeAll(async () => {
  company = await newCompany('inviting')
  main = await company.addStore('main')
  owner = await company.person('owner')
  manager = await company.person('manager', main.id)
})

beforeEach(() => {
  vi.mocked(sendMail).mockReset().mockResolvedValue()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterAll(() => db.close())

test('invites a manager as the owner and staff as a manager', async () => {
  for (const [user, role] of [
    [owner, 'manager'],
    [manager, 'employee'],
  ] as const) {
    const email = `new-${role}@example.com`
    expect(await inviteMember(user, 'inviting', 'main', role, ` New-${role}@Example.com `)).toEqual(
      { ok: true, email },
    )

    const invitations = await invitationsTo(email)
    expect(invitations).toHaveLength(1)
    expect(invitations[0]).toMatchObject({ role, tokenHash: hashToken(lastToken()) })
    expect(JSON.stringify(invitations)).not.toContain(lastToken())
  }
})

test('refuses a manager who invites or resends to a manager', async () => {
  const email = 'only-owner@example.com'
  await inviteMember(owner, 'inviting', 'main', 'manager', email)
  const [invitation] = await invitationsTo(email)

  await expect(inviteMember(manager, 'inviting', 'main', 'manager', email)).rejects.toThrow(
    ForbiddenError,
  )
  await expect(resendInvitation(manager, 'inviting', 'main', invitation.id)).rejects.toThrow(
    ForbiddenError,
  )
  expect(await inviteMember(manager, 'inviting', 'main', 'employee', email)).toEqual({
    ok: false,
    error: 'invited_as_manager',
  })
  expect(await invitationsTo(email)).toEqual([invitation])
})

test('replaces an open invitation to the same address', async () => {
  const email = 'twice@example.com'
  await inviteMember(owner, 'inviting', 'main', 'employee', email)
  await inviteMember(owner, 'inviting', 'main', 'manager', email)

  expect(await invitationsTo(email)).toMatchObject([
    { role: 'manager', tokenHash: hashToken(lastToken()) },
  ])
})

test('sends a new link for an expired invitation', async () => {
  const email = 'late@example.com'
  await inviteMember(manager, 'inviting', 'main', 'employee', email)
  const firstToken = lastToken()
  const [expired] = await invitationsTo(email)
  await endLink(expired.id)

  expect(await resendInvitation(manager, 'inviting', 'main', expired.id)).toEqual({
    ok: true,
    email,
  })

  expect(lastToken()).not.toBe(firstToken)
  const [renewed] = await invitationsTo(email)
  expect(renewed.tokenHash).toBe(hashToken(lastToken()))
  expect(renewed.expiresAt.getTime()).toBeGreaterThan(Date.now())
  expect(await resendInvitation(manager, 'inviting', 'main', expired.id)).toEqual({
    ok: false,
    error: 'not_found',
  })
})

test('refuses a wrong address, members of the store, and the owner', async () => {
  const employee = await company.person('employee', main.id)
  const errorFor = async (email: string) =>
    inviteMember(owner, 'inviting', 'main', 'employee', email)

  expect(await errorFor('maya')).toEqual({ ok: false, error: 'email_invalid' })
  expect(await errorFor(employee.email)).toEqual({ ok: false, error: 'already_joined' })
  expect(await errorFor(owner.email)).toEqual({ ok: false, error: 'is_owner' })
  expect(sendMail).not.toHaveBeenCalled()

  await removeMember(owner, 'inviting', 'main', employee.membershipId)
  expect(await errorFor(employee.email)).toEqual({ ok: true, email: employee.email })
})

test('changes nothing when the email cannot be sent', async () => {
  const email = 'unsent@example.com'
  const failed = { ok: false, error: 'mail_failed' }
  vi.mocked(sendMail).mockRejectedValueOnce(new MailError('refused'))
  expect(await inviteMember(manager, 'inviting', 'main', 'employee', email)).toEqual(failed)
  expect(await invitationsTo(email)).toEqual([])

  await inviteMember(manager, 'inviting', 'main', 'employee', email)
  const before = await invitationsTo(email)
  vi.mocked(sendMail).mockRejectedValueOnce(new MailError('refused'))
  expect(await resendInvitation(manager, 'inviting', 'main', before[0].id)).toEqual(failed)
  expect(await invitationsTo(email)).toEqual(before)
})

test('refuses people who do not manage the store, and invitations of another store', async () => {
  const downtown = await company.addStore('downtown')
  const other = await newCompany('inviting-other')
  const elsewhere = await company.person('manager', downtown.id)
  await inviteMember(owner, 'inviting', 'main', 'employee', 'mine@example.com')
  const [invitation] = await invitationsTo('mine@example.com')
  const people = [
    null,
    await company.person('employee', main.id),
    elsewhere,
    await other.person('owner'),
  ]

  for (const user of people) {
    await expect(
      inviteMember(user, 'inviting', 'main', 'employee', 'new@example.com'),
    ).rejects.toThrow(ForbiddenError)
    await expect(resendInvitation(user, 'inviting', 'main', invitation.id)).rejects.toThrow(
      ForbiddenError,
    )
  }
  expect(await resendInvitation(elsewhere, 'inviting', 'downtown', invitation.id)).toEqual({
    ok: false,
    error: 'not_found',
  })
})
