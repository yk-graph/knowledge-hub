import { expect, test } from 'vitest'

import { codeFromName } from './store-code'

test.each([
  ['Main Street', 'main-street'],
  ['  St. John’s #2 ', 'st-johns-2'],
  ['Café Montréal', 'cafe-montreal'],
  ['Port Coquitlam Centre', 'port-coquitlam-c'],
  ['North Vancouver B Side', 'north-vancouver'],
  ['本店', ''],
])('makes a code from "%s"', (name, code) => {
  expect(codeFromName(name)).toBe(code)
})
