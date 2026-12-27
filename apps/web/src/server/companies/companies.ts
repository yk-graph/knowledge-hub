import { db } from '../lib/db'
import { isUniqueViolation } from '../lib/errors'
import { assertSuperAdmin } from '../users/permissions'
import type { SignedInUser } from '../users/session'
import { RESERVED_COMPANY_CODES } from './reserved-codes'

export type Owner =
  | { status: 'not_invited' }
  | { status: 'invited' | 'expired'; email: string; invitedAt: Date; expiresAt: Date }
  | { status: 'joined'; email: string; name: string; joinedAt: Date }

export type CompanySummary = { code: string; name: string; storeCount: number; owner: Owner }

export type CompanyDetails = {
  code: string
  name: string
  owner: Owner
  stores: { code: string; name: string; createdAt: Date }[]
}

type CreateResult =
  | { ok: true; code: string }
  | { ok: false; errors: { name?: 'missing' | 'too_long'; code?: 'format' | 'reserved' | 'taken' } }

const NAME_MAX_LENGTH = 80
const CODE_MAX_LENGTH = 16
const CODE_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

const { Company, Invitation } = db.orm.public

const companiesWithOwner = () =>
  Company.include('memberships', (memberships) =>
    memberships
      .where({ role: 'owner', status: 'active' })
      .orderBy((membership) => membership.createdAt.asc())
      .include('user', (user) => user.select('name', 'email')),
  ).include('stores', (stores) =>
    stores.select('code', 'name', 'createdAt').orderBy((store) => store.name.asc()),
  )

const openInvitations = (companyIds: number[]) =>
  Invitation.where({ role: 'owner', acceptedAt: null })
    .where((invitation) => invitation.companyId.in(companyIds))
    .all()

type CompanyRow = NonNullable<Awaited<ReturnType<ReturnType<typeof companiesWithOwner>['first']>>>
type InvitationRow = Awaited<ReturnType<typeof openInvitations>>[number]

const ownerOf = (company: CompanyRow, invitations: InvitationRow[]): Owner => {
  const membership = company.memberships[0]
  if (membership?.user)
    return {
      status: 'joined',
      email: membership.user.email,
      name: membership.user.name,
      joinedAt: membership.createdAt,
    }

  const invitation = invitations.find(({ companyId }) => companyId === company.id)
  if (!invitation) return { status: 'not_invited' }

  return {
    status: invitation.expiresAt > new Date() ? 'invited' : 'expired',
    email: invitation.email,
    invitedAt: invitation.createdAt,
    expiresAt: invitation.expiresAt,
  }
}

export const listCompanies = async (user: SignedInUser | null): Promise<CompanySummary[]> => {
  assertSuperAdmin(user)

  const companies = await companiesWithOwner()
    .orderBy([(company) => company.name.asc(), (company) => company.id.asc()])
    .all()
  if (companies.length === 0) return []
  const invitations = await openInvitations(companies.map(({ id }) => id))

  return companies.map((company) => ({
    code: company.code,
    name: company.name,
    storeCount: company.stores.length,
    owner: ownerOf(company, invitations),
  }))
}

export const getCompany = async (
  user: SignedInUser | null,
  code: string,
): Promise<CompanyDetails | null> => {
  assertSuperAdmin(user)

  const company = await companiesWithOwner().where({ code }).first()
  if (!company) return null

  return {
    code: company.code,
    name: company.name,
    owner: ownerOf(company, await openInvitations([company.id])),
    stores: company.stores,
  }
}

export const createCompany = async (
  user: SignedInUser | null,
  input: { name: string; code: string },
): Promise<CreateResult> => {
  assertSuperAdmin(user)

  const name = input.name.trim()
  const code = input.code.trim()
  const errors: Extract<CreateResult, { ok: false }>['errors'] = {}
  if (!name) errors.name = 'missing'
  else if (name.length > NAME_MAX_LENGTH) errors.name = 'too_long'
  if (code.length > CODE_MAX_LENGTH || !CODE_PATTERN.test(code)) errors.code = 'format'
  else if (RESERVED_COMPANY_CODES.has(code)) errors.code = 'reserved'
  if (errors.name || errors.code) return { ok: false, errors }

  try {
    await Company.create({ name, code })
  } catch (error) {
    if (isUniqueViolation(error, 'companies_code_key'))
      return { ok: false, errors: { code: 'taken' } }
    throw error
  }
  return { ok: true, code }
}
