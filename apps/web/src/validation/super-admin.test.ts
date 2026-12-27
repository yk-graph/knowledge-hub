import { expect, test } from 'vitest'

import { superAdminErrorOf, superAdminSchema } from './super-admin'

const valid = { name: 'Aiko Sato', email: 'aiko@example.com', password: '12345678' }

test('trims the name but keeps the password as typed', () => {
  expect(superAdminSchema.parse({ ...valid, name: ' Aiko Sato ', password: ' 1234567 ' })).toEqual({
    ...valid,
    password: ' 1234567 ',
  })
})

test.each([
  ['an empty name', { ...valid, name: ' ' }, 'name_missing'],
  ['a bad email', { ...valid, email: 'aiko' }, 'email_invalid'],
  ['a short password', { ...valid, password: '1234567' }, 'password_length'],
  ['a long password', { ...valid, password: 'a'.repeat(129) }, 'password_length'],
])('refuses %s', (_case, input, expected) => {
  const { error } = superAdminSchema.safeParse(input)
  expect(error && superAdminErrorOf(error)).toBe(expected)
})
