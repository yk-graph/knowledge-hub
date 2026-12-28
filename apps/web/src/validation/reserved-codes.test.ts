import { readdirSync } from 'node:fs'

import { expect, test } from 'vitest'

import { RESERVED_COMPANY_CODES, RESERVED_STORE_CODES } from './reserved-codes'

test('reserves the first part of every page address', () => {
  const appFolder = new URL('../app/', import.meta.url)
  const firstParts = readdirSync(appFolder, { recursive: true, encoding: 'utf8' })
    .filter((path) => /(^|\/)(page|route)\.tsx?$/.test(path))
    .map((path) => path.split('/').filter((part) => !part.startsWith('('))[0]!)
    .filter((part) => !part.startsWith('[') && !/^(page|route)\.tsx?$/.test(part))

  expect(firstParts).toContain('admin')
  expect(firstParts.filter((part) => !RESERVED_COMPANY_CODES.has(part))).toEqual([])
})

test('reserves every page of a company that is not a store', () => {
  const companyFolder = new URL('../app/(protected)/manage/[company]/', import.meta.url)
  const folders = readdirSync(companyFolder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('['))
    .map(({ name }) => name)

  expect(folders).toContain('knowledge')
  expect(folders.filter((folder) => !RESERVED_STORE_CODES.has(folder))).toEqual([])
})
