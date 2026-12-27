import { z } from 'zod'

import { RESERVED_COMPANY_CODES } from './reserved-codes'

export const companySchema = z.object({
  name: z.string().trim().min(1, 'missing').max(80, 'too_long'),
  code: z
    .string()
    .trim()
    .max(16, 'format')
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'format')
    .refine((code) => !RESERVED_COMPANY_CODES.has(code), 'reserved'),
})

export type CompanyInput = z.infer<typeof companySchema>
export type CompanyErrors = { name?: 'missing' | 'too_long'; code?: 'format' | 'reserved' }

export const companyErrorsOf = (error: z.ZodError<CompanyInput>): CompanyErrors => {
  const { name, code } = z.flattenError(error).fieldErrors
  return {
    ...(name && { name: name[0] as CompanyErrors['name'] }),
    ...(code && { code: code[0] as CompanyErrors['code'] }),
  }
}
