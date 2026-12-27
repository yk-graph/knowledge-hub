import { z } from 'zod'

export const passwordSchema = z.string().min(8, 'password_length').max(128, 'password_length')
