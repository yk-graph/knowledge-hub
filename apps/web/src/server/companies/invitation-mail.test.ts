import { expect, test } from 'vitest'

import { ownerInvitationMail } from './invitation-mail'

test('escapes the company name in the email', () => {
  const mail = ownerInvitationMail({
    to: 'owner@example.com',
    companyName: '<b>Tom & Co</b>',
    link: 'https://example.com/invitations/token',
    days: 7,
  })

  expect(mail.html).toContain('&lt;b&gt;Tom &amp; Co&lt;/b&gt;')
})
