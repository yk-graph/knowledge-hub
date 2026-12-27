import { hashPassword } from 'better-auth/crypto'

import { db } from '../lib/db.ts'
import { isEmail, normalizeEmail } from '../lib/email.ts'
import { isUniqueViolation } from '../lib/errors.ts'

const PASSWORD_LENGTH = { min: 8, max: 128 }

type Result =
  | { ok: true; email: string }
  | { ok: false; error: 'name_missing' | 'email_invalid' | 'password_length' | 'email_taken' }

export const createSuperAdmin = async (input: {
  name: string
  email: string
  password: string
}): Promise<Result> => {
  const name = input.name.trim()
  const email = normalizeEmail(input.email)
  const { length } = input.password

  if (!name) return { ok: false, error: 'name_missing' }
  if (!isEmail(email)) return { ok: false, error: 'email_invalid' }
  if (length < PASSWORD_LENGTH.min || length > PASSWORD_LENGTH.max)
    return { ok: false, error: 'password_length' }

  const password = await hashPassword(input.password)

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
