'use server'

import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'

import { nameErrors } from '@/lib/name-errors'
import { currentUser } from '@/lib/session'
import { createCompany } from '@/server/companies/companies'
import { inviteOwner, resendOwnerInvitation } from '@/server/companies/invitations'

const text = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

const companyErrors = {
  name: { missing: 'Enter the company name.', ...nameErrors },
  code: {
    format: 'Use lowercase letters, numbers, and single hyphens between them, up to 16 characters.',
    reserved: 'The app uses this word in its own addresses. Choose another code.',
    taken: 'Another company already uses this code.',
  },
}

export type CompanyFormState = {
  values: { name: string; code: string }
  errors: { name?: string; code?: string }
}

export const createCompanyAction = async (
  _state: CompanyFormState,
  form: FormData,
): Promise<CompanyFormState> => {
  const values = { name: text(form, 'name'), code: text(form, 'code') }
  const result = await createCompany(await currentUser(), values)
  if (result.ok) redirect(`/admin/companies/${result.code}`)

  const { name, code } = result.errors
  return {
    values,
    errors: {
      name: name && companyErrors.name[name],
      code: code && companyErrors.code[code],
    },
  }
}

const invitationErrors = {
  email_invalid: 'Enter an email address, such as owner@example.com.',
  company_not_found: 'This company no longer exists.',
  already_joined: 'This company already has an owner. Reload the page to see them.',
  not_invited: 'There is no invitation to send again. Reload the page.',
  mail_failed: 'The email could not be sent, so nothing was changed. Try again.',
}

export type InvitationResult = { ok: true; email: string } | { ok: false; message: string }

export const inviteOwnerAction = async (code: string, email: string): Promise<InvitationResult> => {
  const result = await inviteOwner(await currentUser(), String(code), String(email))
  if (!result.ok) return { ok: false, message: invitationErrors[result.error] }
  refresh()
  return result
}

export const resendOwnerInvitationAction = async (code: string): Promise<InvitationResult> => {
  const result = await resendOwnerInvitation(await currentUser(), String(code))
  if (!result.ok) return { ok: false, message: invitationErrors[result.error] }
  refresh()
  return result
}
