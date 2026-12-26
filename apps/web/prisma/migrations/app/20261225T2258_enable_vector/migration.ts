#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/906d1c831f080f4f2de7658a635aba0795a567b4512a913b4aff18dd836a01d2/contract';
import endContract from '../../snapshots/906d1c831f080f4f2de7658a635aba0795a567b4512a913b4aff18dd836a01d2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createExtension({ schema: 'public', extension: 'vector' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
