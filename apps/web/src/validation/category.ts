import { z } from 'zod'

export const categoryNameSchema = z.string().trim().min(1, 'missing').max(40, 'too_long')

export type CategoryNameError = 'missing' | 'too_long'

export const categoryNameErrorOf = (error: z.ZodError<string>) =>
  error.issues[0].message as CategoryNameError
