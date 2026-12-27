import { readdirSync } from 'node:fs'

import { expect, test } from 'vitest'

import { RESERVED_COMPANY_CODES } from './reserved-codes'

test('reserves the first part of every page address', () => {
  const appFolder = new URL('../../app/', import.meta.url)
  const firstParts = readdirSync(appFolder, { recursive: true, encoding: 'utf8' })
    .filter((path) => /(^|\/)(page|route)\.tsx?$/.test(path))
    .map((path) => path.split('/').filter((part) => !part.startsWith('('))[0]!)
    .filter((part) => !part.startsWith('[') && !/^(page|route)\.tsx?$/.test(part))

  expect(firstParts).toContain('admin')
  expect(firstParts.filter((part) => !RESERVED_COMPANY_CODES.has(part))).toEqual([])
})
