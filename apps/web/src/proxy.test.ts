import { NextRequest } from 'next/server'
import { beforeEach, expect, test, vi } from 'vitest'

import { getSignedInUser } from '@/server/users/session'

import { proxy } from './proxy'

vi.mock('@/server/users/session', () => ({ getSignedInUser: vi.fn() }))

const signInAs = (isSuperAdmin: boolean) =>
  vi
    .mocked(getSignedInUser)
    .mockResolvedValue({ id: 'user', name: 'Aiko', email: 'aiko@example.com', isSuperAdmin })

const destinationOf = async (path: string) => {
  const response = await proxy(new NextRequest(`https://knowledgehub.example${path}`))
  const location = response.headers.get('location')
  return location && new URL(location).pathname
}

beforeEach(() => {
  vi.mocked(getSignedInUser).mockResolvedValue(null)
})

test('lets a signed-out visitor open the page', async () => {
  expect(await destinationOf('/login')).toBeNull()
  expect(await destinationOf('/home')).toBeNull()
})

test('sends a signed-in person from the login page to the first page', async () => {
  signInAs(false)

  expect(await destinationOf('/login')).toBe('/home')
  expect(await destinationOf('/home')).toBeNull()
})

test('sends a super admin straight to the companies', async () => {
  signInAs(true)

  expect(await destinationOf('/login')).toBe('/admin/companies')
  expect(await destinationOf('/home')).toBe('/admin/companies')
})
