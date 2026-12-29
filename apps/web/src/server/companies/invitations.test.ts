import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'

import { endLink, newCompany, newUser } from '../../../utils/tests/company'
import { hashToken } from '../invitations/link'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import { MailError, sendMail, type Mail } from '../lib/mail'
import type { SignedInUser } from '../users/session'
import { getCompany } from './companies'
import { inviteOwner, resendOwnerInvitation } from './invitations'

vi.mock('../lib/mail', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/mail')>()),
  sendMail: vi.fn(),
}))

const { Membership, Invitation } = db.orm.public
const DAY_MS = 24 * 60 * 60 * 1000

let superAdmin: SignedInUser
let owner: SignedInUser

const invitationsOf = (companyId: number) => Invitation.where({ companyId }).all()

const ownerOf = async (code: string) => (await getCompany(superAdmin, code))?.owner

const sentMails = () => vi.mocked(sendMail).mock.calls.map(([mail]) => mail)

const tokenIn = (mail: Mail) => {
  const token = mail.text.match(/\/invitations\/([\w-]+)/)?.[1]
  expect(token).toHaveLength(43)
  return token!
}

beforeAll(async () => {
  superAdmin = await newUser('admin', true)
  owner = await newUser('owner')
})

beforeEach(() => {
  vi.mocked(sendMail).mockReset().mockResolvedValue()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterAll(() => db.close())

test('refuses signed-out visitors and users who are not super admins, even an owner', async () => {
  const { code, join } = await newCompany('no-invites')
  await join(owner, 'owner')

  for (const user of [null, owner]) {
    await expect(inviteOwner(user, code, 'a@example.com')).rejects.toThrow(ForbiddenError)
    await expect(resendOwnerInvitation(user, code)).rejects.toThrow(ForbiddenError)
  }
  expect(sendMail).not.toHaveBeenCalled()
})

test('invites nobody to an unknown company', async () => {
  expect(await inviteOwner(superAdmin, 'unknown', 'a@example.com')).toEqual({
    ok: false,
    error: 'company_not_found',
  })
})

test('invites an owner for 7 days and stores only the hash of the token', async () => {
  const { id, code } = await newCompany('first-invite')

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
  const { id, code } = await newCompany('bad-email')

  expect(await inviteOwner(superAdmin, code, 'owner')).toEqual({
    ok: false,
    error: 'email_invalid',
  })
  expect(await invitationsOf(id)).toEqual([])
})

test('replaces the link when sending an expired invitation again', async () => {
  const { id, code } = await newCompany('expired-invite')
  await inviteOwner(superAdmin, code, 'owner@example.com')
  const [invitation] = await invitationsOf(id)
  await endLink(invitation.id)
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
  const { code } = await newCompany('never-invited')

  expect(await resendOwnerInvitation(superAdmin, code)).toEqual({ ok: false, error: 'not_invited' })
})

test('changes nothing when the email cannot be sent', async () => {
  const { id, code } = await newCompany('mail-failed')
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
  const { code, join } = await newCompany('owner-joined')
  const membership = await join(owner, 'owner')

  expect(await ownerOf(code)).toMatchObject({ status: 'joined', name: 'owner', email: owner.email })
  const refused = { ok: false, error: 'already_joined' }
  expect(await inviteOwner(superAdmin, code, 'new@example.com')).toEqual(refused)
  expect(await resendOwnerInvitation(superAdmin, code)).toEqual(refused)

  await Membership.where({ id: membership.id }).updateFirst({ status: 'disabled' })

  expect(await ownerOf(code)).toEqual({ status: 'not_invited' })
})
