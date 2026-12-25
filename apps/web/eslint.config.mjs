import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import { defineConfig, globalIgnores } from 'eslint/config'

import { boundaries } from './eslint-rules/boundaries.mjs'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { local: { rules: { boundaries } } },
    rules: { 'local/boundaries': 'error' },
  },
  globalIgnores([
    '.next/**',
    'next-env.d.ts',
    'prisma/contract.d.ts',
    'prisma/migrations/snapshots/**',
  ]),
])
