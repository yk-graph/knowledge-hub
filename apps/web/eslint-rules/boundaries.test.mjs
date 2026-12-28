import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'

import { boundaries } from './boundaries.mjs'

RuleTester.describe = describe
RuleTester.it = it

const inFile = (file) => ({ filename: `/repo/apps/web/src/${file}` })
const invalid = (file, code, messageId) => ({ ...inFile(file), code, errors: [{ messageId }] })

new RuleTester().run('boundaries', boundaries, {
  valid: [
    { ...inFile('server/knowledge/list.ts'), code: "import { db } from '../lib/db'" },
    { ...inFile('server/lib/db.ts'), code: "import postgres from '@prisma/orm-postgres/runtime'" },
    { ...inFile('app/page.tsx'), code: "import { list } from '@/server/knowledge/list'" },
    {
      ...inFile('components/ui/button.tsx'),
      code: "'use client'; import { useState } from 'react'",
    },
    { ...inFile('server/knowledge/list.ts'), code: "import { parse } from 'nextish'" },
    { ...inFile('app/api/auth/route.ts'), code: 'export const a = 1' },
    { ...inFile('actions/a.ts'), code: "import { redirect } from 'next/navigation'" },
    { ...inFile('validation/company.ts'), code: "import { z } from 'zod'" },
    { ...inFile('validation/company.ts'), code: "import { a } from './reserved-codes'" },
    { ...inFile('server/a.ts'), code: "import { a } from '../validation/company'" },
    {
      ...inFile('components/a.tsx'),
      code: "'use client'; import { a } from '@/validation/company'",
    },
  ],
  invalid: [
    invalid('validation/a.ts', "import { db } from '../server/lib/db'", 'validationImports'),
    invalid('validation/a.ts', "import { redirect } from 'next/navigation'", 'validationImports'),
    invalid('app/(protected)/admin/session.ts', 'export const a = 1', 'codeInApp'),
    invalid('server/lib/a.ts', "import { a } from '@/actions/a'", 'serverImportsFramework'),
    invalid('server/knowledge/list.ts', "import { cache } from 'react'", 'serverImportsFramework'),
    invalid(
      'server/lib/session.ts',
      "import { cookies } from 'next/headers'",
      'serverImportsFramework',
    ),
    invalid('server/lib/a.ts', "import { A } from '@/components/a'", 'serverImportsFramework'),
    invalid('server/lib/a.ts', "import { A } from '../../app/a'", 'serverImportsFramework'),
    invalid('server/lib/a.ts', "export { A } from '@/components/a'", 'serverImportsFramework'),
    invalid('server/lib/a.ts', "const a = import('next/cache')", 'serverImportsFramework'),
    invalid(
      'app/page.tsx',
      "import postgres from '@prisma/orm-postgres/runtime'",
      'prismaOutsideServer',
    ),
    invalid(
      'components/a.tsx',
      "'use client'; import { a } from '@/server/a'",
      'clientImportsServer',
    ),
    invalid(
      'components/a.tsx',
      "'use client'; import { a } from '../server/a'",
      'clientImportsServer',
    ),
  ],
})
