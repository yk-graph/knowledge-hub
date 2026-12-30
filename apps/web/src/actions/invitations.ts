'use server'

import { personNameErrors } from '@/lib/error-messages'
import { currentUser } from '@/lib/session'
import { acceptInvitation, createInvitedAccount, type Joined } from '@/server/invitations/accept'

const accountErrors = {
  name: personNameErrors,
  password: { password_length: 'Use 8 to 128 characters.' },
}

const invitationErrors = {
  link_invalid: 'This link no longer works. Ask the person who invited you to send it again.',
  has_account: 'You already have an account. Reload the page to join with your password.',
  other_account: 'This invitation is for another account. Reload the page and try again.',
}

const pageAfter = ({ role, companyCode, storeCode }: Joined) => {
  if (role === 'owner') return `/manage/${companyCode}`
  if (role === 'manager') return `/manage/${companyCode}/${storeCode}/members`
  return '/home'
}

export type JoinResult =
  | { ok: true; href: string }
  | { ok: false; message?: string; errors?: { name?: string; password?: string } }

export const createAccountAction = async (
  token: string,
  name: string,
  password: string,
): Promise<JoinResult> => {
  const result = await createInvitedAccount(String(token), {
    name: String(name),
    password: String(password),
  })
  if (result.ok) return { ok: true, href: pageAfter(result.joined) }
  if (result.error !== 'input_invalid')
    return { ok: false, message: invitationErrors[result.error] }

  const { errors } = result
  return {
    ok: false,
    errors: {
      name: errors.name && accountErrors.name[errors.name],
      password: errors.password && accountErrors.password[errors.password],
    },
  }
}

export const acceptInvitationAction = async (token: string): Promise<JoinResult> => {
  const result = await acceptInvitation(await currentUser(), String(token))
  if (!result.ok) return { ok: false, message: invitationErrors[result.error] }
  return { ok: true, href: pageAfter(result.joined) }
}
