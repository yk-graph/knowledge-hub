'use server'

import { refresh } from 'next/cache'

import { currentUser } from '@/lib/session'
import { markInquiry } from '@/server/contact/inquiries'

const markErrors = { inquiry_not_found: 'This inquiry no longer exists.' }

export type MarkResult = { ok: true } | { ok: false; message: string }

export const markInquiryAction = async (id: string, answered: boolean): Promise<MarkResult> => {
  const result = await markInquiry(await currentUser(), String(id), answered === true)
  if (!result.ok) return { ok: false, message: markErrors[result.error] }
  refresh()
  return result
}
