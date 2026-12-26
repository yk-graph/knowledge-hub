import { afterAll, expect, test } from 'vitest'

import { db } from './db'

afterAll(() => db.close())

test('sorts vectors by cosine distance', async () => {
  const query = db.raw.sql`
    SELECT name
    FROM (VALUES ('far', '[0,1,0]'::vector), ('near', '[0.9,0.1,0]'::vector)) AS items (name, embedding)
    ORDER BY embedding <=> '[1,0,0]'::vector
  `
    .returnsRow({ name: { codecId: 'pg/text@1', nullable: false } })
    .build()

  expect(await db.query(query)).toEqual([{ name: 'near' }, { name: 'far' }])
})
