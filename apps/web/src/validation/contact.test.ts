import { expect, test } from 'vitest'

import { contactMessageSchema, contactNameSchema, contactTopicSchema } from './contact'

const errorOf = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message

test('counts a line break as one character, as the counter on the page does', () => {
  const message = `${'a'.repeat(200)}\r\n${'b'.repeat(199)}`

  expect(contactMessageSchema.parse(message)).toHaveLength(400)
  expect(errorOf(contactMessageSchema.safeParse(`${message}c`))).toBe('too_long')
})

test('refuses an empty name and message', () => {
  expect(errorOf(contactNameSchema.safeParse('  '))).toBe('missing')
  expect(errorOf(contactMessageSchema.safeParse(' \n '))).toBe('missing')
})

test('keeps the name on one line', () => {
  expect(contactNameSchema.parse(' Alex\r\nKim ')).toBe('Alex Kim')
  expect(errorOf(contactNameSchema.safeParse('a'.repeat(81)))).toBe('too_long')
})

test('refuses a topic that is not on the list', () => {
  expect(contactTopicSchema.parse('start')).toBe('start')
  expect(errorOf(contactTopicSchema.safeParse('spam'))).toBe('unknown')
})
