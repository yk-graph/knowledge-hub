import { z } from 'zod'

import { codeSchema } from './code'
import { nameSchema, type NameError } from './name'
import { RESERVED_COMPANY_CODES } from './reserved-codes'

export const companySchema = z.object({
  name: nameSchema,
  code: codeSchema(RESERVED_COMPANY_CODES),
})

export type CompanyInput = z.infer<typeof companySchema>
export type CompanyErrors = { name?: NameError; code?: 'format' | 'reserved' }

export const companyErrorsOf = (error: z.ZodError<CompanyInput>): CompanyErrors => {
  const { name, code } = z.flattenError(error).fieldErrors
  return {
    ...(name && { name: name[0] as CompanyErrors['name'] }),
    ...(code && { code: code[0] as CompanyErrors['code'] }),
  }
}
