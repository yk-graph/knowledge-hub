import { existsSync } from 'node:fs'

import pgvector from '@prisma/orm-extension-pgvector/control'
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config'
import { definePrismaConfig } from 'prisma/config'

if (existsSync('.env')) process.loadEnvFile('.env')

export default definePrismaConfig({
  orm: ormConfig({
    contract: './prisma/contract/*.prisma',
    output: './prisma',
    migrations: { dir: './prisma/migrations' },
    extensions: [pgvector],
    db: { connection: process.env.DATABASE_URL! },
  }),
})
