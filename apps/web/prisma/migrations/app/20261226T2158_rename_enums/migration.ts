#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/9e3eb6181882c09e765d5d10cf22ba4943d9f1c53af42cb7c9a44a645ebbaffa/contract';
import startContract from '../../snapshots/9e3eb6181882c09e765d5d10cf22ba4943d9f1c53af42cb7c9a44a645ebbaffa/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/edf50f9de984533c697a74089c7bf57fdaf1c9842ad63081df1ffbec01c91b60/contract';
import endContract from '../../snapshots/edf50f9de984533c697a74089c7bf57fdaf1c9842ad63081df1ffbec01c91b60/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
