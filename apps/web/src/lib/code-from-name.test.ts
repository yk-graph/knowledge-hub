import { expect, test } from 'vitest'

import { codeFromName, withName } from './code-from-name'

test.each([
  ['C Market', 'c-market'],
  ['Starbucks Coffee', 'starbucks-coffee'],
  ['Blenz  coffee', 'blenz-coffee'],
  ['Main Street', 'main-street'],
  ['  St. John’s #2 ', 'st-johns-2'],
  ["St. John's #2", 'st-johns-2'],
  ['Café Montréal', 'cafe-montreal'],
  ['Port Coquitlam Centre', 'port-coquitlam-c'],
  ['North Vancouver B Side', 'north-vancouver'],
  ['本店', ''],
])('makes a code from "%s"', (name, code) => {
  expect(codeFromName(name)).toBe(code)
})

test('fills in the code while the name is typed', () => {
  const typed = [...'C Market'].reduce((values, letter) => withName(values, values.name + letter), {
    name: '',
    code: '',
  })
  expect(typed).toEqual({ name: 'C Market', code: 'c-market' })
})

test('keeps a code that was typed, until it is emptied', () => {
  const typed = { name: 'C Market', code: 'cmarket' }
  expect(withName(typed, 'C Markets')).toEqual({ name: 'C Markets', code: 'cmarket' })
  expect(withName({ ...typed, code: '' }, 'C Markets')).toEqual({
    name: 'C Markets',
    code: 'c-markets',
  })
})
