import { z } from 'zod'

import { passwordSchema } from './password'

export const accountSchema = z.object({
  name: z.string().trim().min(1, 'missing').max(80, 'too_long'),
  password: passwordSchema,
})

export type AccountInput = z.infer<typeof accountSchema>
export type AccountErrors = { name?: 'missing' | 'too_long'; password?: 'password_length' }

export const accountErrorsOf = (error: z.ZodError<AccountInput>): AccountErrors => {
  const { name, password } = z.flattenError(error).fieldErrors
  return {
    ...(name && { name: name[0] as AccountErrors['name'] }),
    ...(password && { password: 'password_length' }),
  }
}
