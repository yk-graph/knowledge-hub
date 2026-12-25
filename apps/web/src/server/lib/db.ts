import pgvector from '@prisma/orm-extension-pgvector/runtime'
import postgres from '@prisma/orm-postgres/runtime'
import { contractFromJson } from '@prisma/orm-postgres/static'

import type { Contract } from '../../../prisma/contract.d'
import contractJson from '../../../prisma/contract.json' with { type: 'json' }

const createClient = () =>
  postgres({
    contract: contractFromJson<Contract>(contractJson),
    extensions: [pgvector],
    url: process.env.DATABASE_URL!,
  })

const cache = globalThis as typeof globalThis & { db?: ReturnType<typeof createClient> }

export const db = cache.db ?? createClient()

if (process.env.NODE_ENV !== 'production') cache.db = db
