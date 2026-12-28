import { prismaAdapter } from '@prisma/orm-better-auth'
import { betterAuth } from 'better-auth/minimal'

import { db } from './db'

const isDevelopment = process.env.NODE_ENV === 'development'

export const auth = betterAuth({
  appName: 'KnowledgeHub',
  baseURL: process.env.APP_URL,
  trustedOrigins: isDevelopment ? ['http://localhost:4220'] : [],
  database: prismaAdapter(db, { transaction: true }),
  emailAndPassword: { enabled: true, disableSignUp: true },
  disabledPaths: ['/update-user'],
  user: {
    fields: { image: 'avatarKey' },
    additionalFields: {
      isSuperAdmin: { type: 'boolean', required: true, defaultValue: false, input: false },
    },
  },
  rateLimit: { enabled: true },
  advanced: {
    database: { generateId: false },
    ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
  },
})
