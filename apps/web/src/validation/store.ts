import { z } from 'zod'

import { codeSchema } from './code'
import { nameSchema, type NameError } from './name'
import { RESERVED_STORE_CODES } from './reserved-codes'

export const STORE_TIME_ZONES = [
  'America/Vancouver',
  'America/Edmonton',
  'America/Regina',
  'America/Winnipeg',
  'America/Toronto',
  'America/Halifax',
  'America/St_Johns',
] as const

export const storeSchema = z.object({
  name: nameSchema,
  code: codeSchema(RESERVED_STORE_CODES),
  timezone: z.enum(STORE_TIME_ZONES, 'unknown'),
})

export type StoreInput = { name: string; code: string; timezone: string }
export type StoreErrors = {
  name?: NameError
  code?: 'format' | 'reserved'
  timezone?: 'unknown'
}

export const storeErrorsOf = (error: z.ZodError<z.infer<typeof storeSchema>>): StoreErrors => {
  const { name, code, timezone } = z.flattenError(error).fieldErrors
  return {
    ...(name && { name: name[0] as StoreErrors['name'] }),
    ...(code && { code: code[0] as StoreErrors['code'] }),
    ...(timezone && { timezone: 'unknown' }),
  }
}
