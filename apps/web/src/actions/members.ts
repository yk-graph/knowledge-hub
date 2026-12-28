'use server'

import { refresh } from 'next/cache'

import { currentUser } from '@/lib/session'
import { inviteMember, resendInvitation } from '@/server/members/invitations'
import { removeMember } from '@/server/members/members'

const errors = {
  email_invalid: 'Enter an email address, such as name@example.com.',
  already_joined: 'This person is already in the store.',
  is_owner: 'This person is the owner, who can already open every store.',
  invited_as_manager: 'The owner already invited this person as a manager.',
  not_found: 'This list has changed. Reload the page and try again.',
  mail_failed: 'The email could not be sent, so nothing was changed. Try again.',
}

export type MemberResult = { ok: true; done: string } | { ok: false; message: string }

type Place = { company: string; store: string }

const sent = (
  result: Awaited<ReturnType<typeof inviteMember | typeof resendInvitation>>,
): MemberResult => {
  if (!result.ok) return { ok: false, message: errors[result.error] }
  refresh()
  return { ok: true, done: `Invite sent to ${result.email}` }
}

export const inviteMemberAction = async (
  { company, store }: Place,
  role: 'manager' | 'employee',
  email: string,
): Promise<MemberResult> =>
  sent(
    await inviteMember(
      await currentUser(),
      String(company),
      String(store),
      role === 'employee' ? 'employee' : 'manager',
      String(email),
    ),
  )

export const resendInvitationAction = async (
  { company, store }: Place,
  invitationId: string,
): Promise<MemberResult> =>
  sent(
    await resendInvitation(
      await currentUser(),
      String(company),
      String(store),
      String(invitationId),
    ),
  )

export const removeMemberAction = async (
  { company, store }: Place,
  membershipId: string,
): Promise<MemberResult> => {
  const result = await removeMember(
    await currentUser(),
    String(company),
    String(store),
    String(membershipId),
  )
  if (!result.ok) return { ok: false, message: errors[result.error] }
  refresh()
  return { ok: true, done: `${result.name} removed` }
}
