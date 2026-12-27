import { expect, test } from 'vitest'

import { memberInvitationMail, ownerInvitationMail } from './mail'

const to = 'maya@example.com'
const link = 'https://example.com/invitations/token'

test('escapes the names in the email', () => {
  const companyName = '<b>Tom & Co</b>'
  const mails = [
    ownerInvitationMail({ to, link, companyName }),
    memberInvitationMail({ to, link, companyName, storeName: '<i>Main</i>', role: 'manager' }),
  ]

  for (const { html } of mails) {
    expect(html).toContain('&lt;b&gt;Tom &amp; Co&lt;/b&gt;')
    expect(html).not.toMatch(/<[bi]>/)
  }
})

test('says which store and role the invitation is for', () => {
  const input = { to, link, companyName: 'C Market', storeName: 'Main Street' }

  expect(memberInvitationMail({ ...input, role: 'manager' }).text).toContain(
    'as a manager of Main Street at C Market',
  )
  expect(memberInvitationMail({ ...input, role: 'employee' }).text).toContain(
    'as staff of Main Street at C Market',
  )
})
