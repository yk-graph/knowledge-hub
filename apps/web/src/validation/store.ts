import { z } from 'zod'

import { codeSchema } from './code'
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
  name: z.string().trim().min(1, 'missing').max(80, 'too_long'),
  code: codeSchema(RESERVED_STORE_CODES),
  timezone: z.enum(STORE_TIME_ZONES, 'unknown'),
})

export type StoreInput = { name: string; code: string; timezone: string }
export type StoreErrors = {
  name?: 'missing' | 'too_long'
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
