import { expect, test } from 'vitest'

import { companyErrorsOf, companySchema } from './company'

const errorsFor = (input: { name: string; code: string }) => {
  const { error } = companySchema.safeParse(input)
  return error && companyErrorsOf(error)
}

test('trims the name and the code', () => {
  expect(companySchema.parse({ name: ' C Market ', code: ' cmarket ' })).toEqual({
    name: 'C Market',
    code: 'cmarket',
  })
})

test('refuses a name with two spaces in a row', () => {
  expect(errorsFor({ name: 'Blenz  coffee', code: 'blenz-coffee' })).toEqual({ name: 'spaces' })
})

test.each(['', 'C-Market', 'c_market', '-market', 'c--market', 'a-code-of-17-char'])(
  'refuses the company code "%s"',
  (code) => {
    expect(errorsFor({ name: 'C Market', code })).toEqual({ code: 'format' })
  },
)

test('refuses a code the app uses in its own addresses', () => {
  expect(errorsFor({ name: 'Admin', code: 'admin' })).toEqual({ code: 'reserved' })
})

test('reports both fields at once', () => {
  expect(errorsFor({ name: '', code: '' })).toEqual({ name: 'missing', code: 'format' })
})
