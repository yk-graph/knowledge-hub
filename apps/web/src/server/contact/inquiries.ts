import { inquiryIdSchema } from '../../validation/inquiry'
import { db } from '../lib/db'
import { assertSuperAdmin } from '../users/permissions'
import type { SignedInUser } from '../users/session'

const { Inquiry } = db.orm.public

const newestFirst = () => Inquiry.orderBy((inquiry) => inquiry.id.desc())

type InquiryRow = Awaited<ReturnType<ReturnType<typeof newestFirst>['all']>>[number]

const inquiryOf = ({ id, name, email, topic, message, createdAt, answeredAt }: InquiryRow) => ({
  id,
  name,
  email,
  topic,
  message,
  receivedAt: createdAt,
  answered: answeredAt !== null,
})

export type Inquiry = ReturnType<typeof inquiryOf>

export const listInquiries = async (user: SignedInUser | null): Promise<Inquiry[]> => {
  assertSuperAdmin(user)
  return (await newestFirst().all()).map(inquiryOf)
}

export const getInquiry = async (
  user: SignedInUser | null,
  idText: string,
): Promise<Inquiry | null> => {
  assertSuperAdmin(user)
  const id = inquiryIdSchema.safeParse(idText)
  if (!id.success) return null

  const inquiry = await Inquiry.where({ id: id.data }).first()
  return inquiry && inquiryOf(inquiry)
}

export const markInquiry = async (
  user: SignedInUser | null,
  idText: string,
  answered: boolean,
): Promise<{ ok: true } | { ok: false; error: 'inquiry_not_found' }> => {
  assertSuperAdmin(user)
  const id = inquiryIdSchema.safeParse(idText)
  if (!id.success) return { ok: false, error: 'inquiry_not_found' }

  const inquiry = await Inquiry.where({ id: id.data }).updateFirst({
    answeredAt: answered ? new Date() : null,
  })
  return inquiry ? { ok: true } : { ok: false, error: 'inquiry_not_found' }
}
