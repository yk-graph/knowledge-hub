import { z } from 'zod'

export const codeSchema = (reserved: ReadonlySet<string>) =>
  z
    .string()
    .trim()
    .max(16, 'format')
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'format')
    .refine((code) => !reserved.has(code), 'reserved')
