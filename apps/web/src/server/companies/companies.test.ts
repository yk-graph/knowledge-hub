import { readdirSync } from 'node:fs'

import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'

import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import { MailError, sendMail, type Mail } from '../lib/mail'
import type { SignedInUser } from '../users/session'
import { createCompany, getCompany, listCompanies } from './companies'
import { hashToken, inviteOwner, resendOwnerInvitation } from './invitations'
import { RESERVED_COMPANY_CODES } from './reserved-codes'

vi.mock('../lib/mail', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/mail')>()),
  sendMail: vi.fn(),
}))

const { User, Company, Store, Membership, Invitation } = db.orm.public
const DAY_MS = 24 * 60 * 60 * 1000

let superAdmin: SignedInUser
let owner: SignedInUser
let companyNumber = 0

const newCompany = async () => {
  const code = `company-${++companyNumber}`
  expect(await createCompany(superAdmin, { name: `Company ${companyNumber}`, code })).toEqual({
    ok: true,
    code,
  })
  const { id } = (await Company.where({ code }).first())!
  return { id, code }
}

const invitationsOf = (companyId: number) => Invitation.where({ companyId }).all()

const ownerOf = async (code: string) => (await getCompany(superAdmin, code))?.owner

const sentMails = () => vi.mocked(sendMail).mock.calls.map(([mail]) => mail)

const tokenIn = (mail: Mail) => {
  const token = mail.text.match(/\/invitations\/([\w-]+)/)?.[1]
  expect(token).toHaveLength(43)
  return token!
}

beforeAll(async () => {
  const create = async (name: string, isSuperAdmin: boolean) => {
    const user = await User.create({ name, email: `${name}@companies.example`, isSuperAdmin })
    return { id: user.id, name, email: user.email, isSuperAdmin }
  }
  superAdmin = await create('admin', true)
  owner = await create('owner', false)
})

beforeEach(() => {
  vi.mocked(sendMail).mockReset().mockResolvedValue()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterAll(() => db.close())

test('refuses signed-out visitors and users who are not super admins, even an owner', async () => {
  const { id, code } = await newCompany()
  await Membership.create({ userId: owner.id, companyId: id, role: 'owner' })

  for (const user of [null, owner]) {
    await expect(listCompanies(user)).rejects.toThrow(ForbiddenError)
    await expect(getCompany(user, code)).rejects.toThrow(ForbiddenError)
    await expect(createCompany(user, { name: 'New', code: 'new' })).rejects.toThrow(ForbiddenError)
    await expect(inviteOwner(user, code, 'a@example.com')).rejects.toThrow(ForbiddenError)
    await expect(resendOwnerInvitation(user, code)).rejects.toThrow(ForbiddenError)
  }
  expect(await Company.where({ code: 'new' }).first()).toBeNull()
  expect(sendMail).not.toHaveBeenCalled()
})

test('lists companies by name with their stores and owners', async () => {
  const { id, code } = await newCompany()
  const store = { companyId: id, timezone: 'America/Vancouver' }
  await Store.create({ ...store, code: 'main-st', name: 'Main Street' })
  await Store.create({ ...store, code: 'downtown', name: 'Downtown' })

  const companies = await listCompanies(superAdmin)

  expect(companies.map(({ name }) => name)).toEqual(
    companies.map(({ name }) => name).toSorted((a, b) => a.localeCompare(b)),
  )
  expect(companies.find((company) => company.code === code)).toMatchObject({
    storeCount: 2,
    owner: { status: 'not_invited' },
  })
  expect((await getCompany(superAdmin, code))?.stores.map((s) => s.code)).toEqual([
    'downtown',
    'main-st',
  ])
})

test('finds no company for an unknown code', async () => {
  expect(await getCompany(superAdmin, 'unknown')).toBeNull()
  expect(await inviteOwner(superAdmin, 'unknown', 'a@example.com')).toEqual({
    ok: false,
    error: 'company_not_found',
  })
})

test('refuses a code the app uses in its own addresses', async () => {
  expect(await createCompany(superAdmin, { name: 'Admin', code: 'admin' })).toEqual({
    ok: false,
    errors: { code: 'reserved' },
  })
  expect(await Company.where({ code: 'admin' }).first()).toBeNull()
})

test('reserves the first part of every page address', () => {
  const appFolder = new URL('../../app/', import.meta.url)
  const firstParts = readdirSync(appFolder, { recursive: true, encoding: 'utf8' })
    .filter((path) => /(^|\/)(page|route)\.tsx?$/.test(path))
    .map((path) => path.split('/').filter((part) => !part.startsWith('('))[0]!)
    .filter((part) => !part.startsWith('[') && !/^(page|route)\.tsx?$/.test(part))

  expect(firstParts).toContain('admin')
  expect(firstParts.filter((part) => !RESERVED_COMPANY_CODES.has(part))).toEqual([])
})

test('refuses an empty name and a code that is taken', async () => {
  const { code } = await newCompany()

  expect(await createCompany(superAdmin, { name: ' ', code: 'valid' })).toEqual({
    ok: false,
    errors: { name: 'missing' },
  })
  expect(await createCompany(superAdmin, { name: 'Another', code })).toEqual({
    ok: false,
    errors: { code: 'taken' },
  })
})

test.each(['', 'C-Market', 'c_market', '-market', 'c--market', 'a-code-of-17-char'])(
  'refuses the company code "%s"',
  async (code) => {
    expect(await createCompany(superAdmin, { name: 'C Market', code })).toEqual({
      ok: false,
      errors: { code: 'format' },
    })
  },
)

test('invites an owner for 7 days and stores only the hash of the token', async () => {
  const { id, code } = await newCompany()

  expect(await inviteOwner(superAdmin, code, ' Owner@Example.com ')).toEqual({
    ok: true,
    email: 'owner@example.com',
  })

  const [mail] = sentMails()
  expect(mail.to).toBe('owner@example.com')
  expect(mail.text).toContain(`${process.env.APP_URL}/invitations/`)
  const token = tokenIn(mail)
  const invitations = await invitationsOf(id)
  expect(invitations).toHaveLength(1)
  expect(invitations[0]).toMatchObject({ tokenHash: hashToken(token), invitedBy: superAdmin.id })
  expect(JSON.stringify(invitations)).not.toContain(token)
  expect(invitations[0].expiresAt.getTime() - Date.now()).toBeGreaterThan(7 * DAY_MS - 60_000)
  expect(invitations[0].expiresAt.getTime() - Date.now()).toBeLessThanOrEqual(7 * DAY_MS)
  expect(await ownerOf(code)).toMatchObject({ status: 'invited', email: 'owner@example.com' })
})

test('refuses something that is not an email address', async () => {
  const { id, code } = await newCompany()

  expect(await inviteOwner(superAdmin, code, 'owner')).toEqual({
    ok: false,
    error: 'email_invalid',
  })
  expect(await invitationsOf(id)).toEqual([])
})

test('replaces the link when sending an expired invitation again', async () => {
  const { id, code } = await newCompany()
  await inviteOwner(superAdmin, code, 'owner@example.com')
  await Invitation.where({ companyId: id }).updateFirst({ expiresAt: new Date(Date.now() - 1) })
  expect(await ownerOf(code)).toMatchObject({ status: 'expired' })

  expect(await resendOwnerInvitation(superAdmin, code)).toEqual({
    ok: true,
    email: 'owner@example.com',
  })

  const [first, second] = sentMails().map(tokenIn)
  expect(second).not.toBe(first)
  expect((await invitationsOf(id)).map(({ tokenHash }) => tokenHash)).toEqual([hashToken(second)])
  expect(await ownerOf(code)).toMatchObject({ status: 'invited' })
})

test('has nothing to send again before the first invitation', async () => {
  const { code } = await newCompany()

  expect(await resendOwnerInvitation(superAdmin, code)).toEqual({ ok: false, error: 'not_invited' })
})

test('changes nothing when the email cannot be sent', async () => {
  const { id, code } = await newCompany()
  const failed = { ok: false, error: 'mail_failed' }

  vi.mocked(sendMail).mockRejectedValueOnce(new MailError('refused'))
  expect(await inviteOwner(superAdmin, code, 'owner@example.com')).toEqual(failed)
  expect(await invitationsOf(id)).toEqual([])

  await inviteOwner(superAdmin, code, 'owner@example.com')
  const before = await invitationsOf(id)
  vi.mocked(sendMail).mockRejectedValueOnce(new MailError('refused'))
  expect(await resendOwnerInvitation(superAdmin, code)).toEqual(failed)
  expect(await invitationsOf(id)).toEqual(before)
})

test('shows an owner who joined, until the membership is disabled', async () => {
  const { id, code } = await newCompany()
  const membership = await Membership.create({ userId: owner.id, companyId: id, role: 'owner' })

  expect(await ownerOf(code)).toMatchObject({ status: 'joined', name: 'owner', email: owner.email })
  const refused = { ok: false, error: 'already_joined' }
  expect(await inviteOwner(superAdmin, code, 'new@example.com')).toEqual(refused)
  expect(await resendOwnerInvitation(superAdmin, code)).toEqual(refused)

  await Membership.where({ id: membership.id }).updateFirst({ status: 'disabled' })

  expect(await ownerOf(code)).toEqual({ status: 'not_invited' })
})

test('escapes the company name in the email', async () => {
  const code = 'escaped'
  await createCompany(superAdmin, { name: '<b>Tom & Co</b>', code })
  await inviteOwner(superAdmin, code, 'owner@example.com')

  expect(sentMails()[0].html).toContain('&lt;b&gt;Tom &amp; Co&lt;/b&gt;')
})
