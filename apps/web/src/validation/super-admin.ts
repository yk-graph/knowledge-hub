import { z } from 'zod'

import { emailSchema } from './email.ts'

export const superAdminSchema = z.object({
  name: z.string().trim().min(1),
  email: emailSchema,
  password: z.string().min(8).max(128),
})

export type SuperAdminInput = z.infer<typeof superAdminSchema>
export type SuperAdminError = 'name_missing' | 'email_invalid' | 'password_length'

export const superAdminErrorOf = (error: z.ZodError<SuperAdminInput>): SuperAdminError => {
  const { name, email } = z.flattenError(error).fieldErrors
  if (name) return 'name_missing'
  return email ? 'email_invalid' : 'password_length'
}
