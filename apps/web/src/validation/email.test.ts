import { expect, test } from 'vitest'

import { emailSchema } from './email'

test('stores an email in lower case without spaces around it', () => {
  expect(emailSchema.parse(' Owner@Example.com ')).toBe('owner@example.com')
})

test.each(['', 'owner', 'owner@example', 'a b@example.com', `${'a'.repeat(250)}@example.com`])(
  'refuses the email "%s"',
  (email) => {
    expect(emailSchema.safeParse(email).success).toBe(false)
  },
)
