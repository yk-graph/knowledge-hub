#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/08cd4bffe76046029ea570316333f5bd2517a656c4c6d44aabf1c1a466fcf460/contract';
import startContract from '../../snapshots/08cd4bffe76046029ea570316333f5bd2517a656c4c6d44aabf1c1a466fcf460/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a6a59e609d0222b6302cb46a7a7be95f6a5f66e21405cbfcb3f33aba1ed72ecc/contract';
import endContract from '../../snapshots/a6a59e609d0222b6302cb46a7a7be95f6a5f66e21405cbfcb3f33aba1ed72ecc/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'inquiries',
        columns: [
          col('answered_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('message', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('topic', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'inquiries_topic_check_5ee9200c',
            sql`"topic" IN ('start', 'question', 'problem', 'other')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inquiries',
        index: 'inquiries_email_idx_46df9cad',
        columns: ['email'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
