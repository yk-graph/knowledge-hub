import { z } from 'zod'

export type NameError = 'missing' | 'too_long' | 'spaces'

export const nameSchema = z
  .string()
  .trim()
  .min(1, 'missing')
  .max(80, 'too_long')
  .refine((name) => !/[^\S ]| {2}/.test(name), 'spaces')
