import { existsSync } from 'node:fs'
import path from 'node:path'

import { defineConfig } from 'vitest/config'

if (existsSync('.env')) process.loadEnvFile('.env')
if (!process.env.DATABASE_URL) throw new Error('Copy apps/web/.env.example to apps/web/.env first.')

const testUrl = new URL(process.env.DATABASE_URL)
testUrl.pathname += '_test'
process.env.DATABASE_URL = testUrl.toString()

export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: {
    include: ['src/**/*.test.ts', 'eslint-rules/**/*.test.mjs'],
    globalSetup: './utils/tests/database.ts',
  },
})
