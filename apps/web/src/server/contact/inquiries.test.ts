import { afterAll, beforeAll, expect, test } from 'vitest'

import { newCompany, newUser } from '../../../utils/tests/company'
import { db } from '../lib/db'
import { ForbiddenError } from '../lib/errors'
import type { SignedInUser } from '../users/session'
import { getInquiry, listInquiries, markInquiry } from './inquiries'

const { Inquiry } = db.orm.public

let superAdmin: SignedInUser

beforeAll(async () => {
  superAdmin = await newUser('admin', true)
})

afterAll(() => db.close())

const newInquiry = async (name: string) => {
  const inquiry = { name, email: 'alex@example.com', topic: 'start', message: 'Hello' } as const
  return String((await Inquiry.create(inquiry)).id)
}

test('refuses signed-out visitors, owners, and store managers', async () => {
  const id = await newInquiry('Private')
  const { addStore, person } = await newCompany('no-inquiries')
  const store = await addStore('main')

  for (const user of [null, await person('owner'), await person('manager', store.id)]) {
    await expect(listInquiries(user)).rejects.toThrow(ForbiddenError)
    await expect(getInquiry(user, id)).rejects.toThrow(ForbiddenError)
    await expect(markInquiry(user, id, true)).rejects.toThrow(ForbiddenError)
  }
  expect(await getInquiry(superAdmin, id)).toMatchObject({ answered: false })
})

test('lists the newest inquiry first', async () => {
  const older = await newInquiry('Older')
  const newer = await newInquiry('Newer')

  const ids = (await listInquiries(superAdmin)).map(({ id }) => String(id))
  expect(ids.indexOf(newer)).toBeLessThan(ids.indexOf(older))
})

test('marks an inquiry as answered, and as new again', async () => {
  const id = await newInquiry('Alex Kim')
  const other = await newInquiry('Other')
  const answered = async (wanted: string) =>
    (await listInquiries(superAdmin)).find((inquiry) => String(inquiry.id) === wanted)?.answered

  expect(await markInquiry(superAdmin, id, true)).toEqual({ ok: true })
  expect(await answered(id)).toBe(true)
  expect(await answered(other)).toBe(false)

  expect(await markInquiry(superAdmin, id, false)).toEqual({ ok: true })
  expect(await answered(id)).toBe(false)
})

test('finds nothing for a number that does not exist or is not a number', async () => {
  for (const id of ['999999999', '99999999999', '0', '-1', '1e3', 'abc', '']) {
    expect(await getInquiry(superAdmin, id)).toBeNull()
    expect(await markInquiry(superAdmin, id, true)).toEqual({
      ok: false,
      error: 'inquiry_not_found',
    })
  }
})
