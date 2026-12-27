import { hashPassword } from 'better-auth/crypto'

import {
  superAdminErrorOf,
  superAdminSchema,
  type SuperAdminError,
  type SuperAdminInput,
} from '../../validation/super-admin.ts'
import { db } from '../lib/db.ts'
import { isUniqueViolation } from '../lib/errors.ts'

type Result = { ok: true; email: string } | { ok: false; error: SuperAdminError | 'email_taken' }

export const createSuperAdmin = async (input: SuperAdminInput): Promise<Result> => {
  const parsed = superAdminSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: superAdminErrorOf(parsed.error) }

  const { name, email } = parsed.data
  const password = await hashPassword(parsed.data.password)

  try {
    await db.transaction(async (tx) => {
      const user = await tx.orm.public.User.create({
        name,
        email,
        emailVerified: true,
        isSuperAdmin: true,
      })
      await tx.orm.public.Account.create({
        userId: user.id,
        providerId: 'credential',
        accountId: user.id,
        password,
      })
    })
  } catch (error) {
    if (isUniqueViolation(error, 'users_email_key')) return { ok: false, error: 'email_taken' }
    throw error
  }

  return { ok: true, email }
}
