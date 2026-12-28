import { expect, test } from 'vitest'

import { nameSchema } from './name'

const errorFor = (name: string) => nameSchema.safeParse(name).error?.issues[0]?.message

test('accepts single spaces between words and trims the name', () => {
  expect(nameSchema.parse(' Starbucks Coffee  ')).toBe('Starbucks Coffee')
  expect(nameSchema.parse('\u3000C Market\u3000')).toBe('C Market')
})

test.each(['Blenz  coffee', 'Blenz\u3000coffee', 'Blenz\tcoffee', 'Blenz\u00a0coffee'])(
  'refuses the spaces in %j',
  (name) => {
    expect(errorFor(name)).toBe('spaces')
  },
)

test('refuses an empty or a long name', () => {
  expect(errorFor(' ')).toBe('missing')
  expect(errorFor('a'.repeat(80))).toBeUndefined()
  expect(errorFor('a'.repeat(81))).toBe('too_long')
})
