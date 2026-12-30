import { afterEach, expect, test, vi } from 'vitest'

import { contactEmail } from './contact-email'

afterEach(() => vi.unstubAllEnvs())

test('gives the address from the settings', () => {
  vi.stubEnv('CONTACT_EMAIL', 'hello@example.com')
  expect(contactEmail()).toBe('hello@example.com')
})

test('stops when the address is missing, so the page never goes live without it', () => {
  vi.stubEnv('CONTACT_EMAIL', '')
  expect(contactEmail).toThrow('Set CONTACT_EMAIL.')
})
