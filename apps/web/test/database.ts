import { execFileSync } from 'node:child_process'

import { Client } from 'pg'

export default async function setup() {
  const url = new URL(process.env.DATABASE_URL!)
  const name = url.pathname.slice(1)
  if (!name.endsWith('_test')) throw new Error(`Tests refuse to reset the database "${name}".`)

  const server = new URL(url)
  server.pathname = '/postgres'
  const client = new Client({ connectionString: server.toString() })
  await client.connect()
  await client.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`)
  await client.query(`CREATE DATABASE "${name}"`)
  await client.end()

  execFileSync('prisma', ['db', 'migrate', '--db', url.toString()], { stdio: 'pipe' })
}
