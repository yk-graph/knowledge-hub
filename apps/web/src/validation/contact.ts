import { z } from 'zod'

export const CONTACT_TOPICS = ['start', 'question', 'problem', 'other'] as const

export type ContactTopic = (typeof CONTACT_TOPICS)[number]

export const MESSAGE_LENGTH = 400

export const contactTopicSchema = z.enum(CONTACT_TOPICS, 'unknown')

export const contactNameSchema = z
  .string()
  .transform((name) => name.replace(/\s+/g, ' ').trim())
  .pipe(z.string().min(1, 'missing').max(80, 'too_long'))

export const contactMessageSchema = z
  .string()
  .transform((message) => message.replace(/\r\n?/g, '\n').trim())
  .pipe(z.string().min(1, 'missing').max(MESSAGE_LENGTH, 'too_long'))
