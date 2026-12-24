import { readFileSync } from 'node:fs'
import path from 'node:path'

import { checkoutOf, readInput, run } from './lib.mjs'

const input = await readInput()
const root = checkoutOf(input.cwd)
if (!root) process.exit(0)

const status = run(root, 'git', ['status', '--porcelain'])
if (status.status === 0 && status.stdout.trim() === '') process.exit(0)

const { scripts = {} } = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const failures = []

for (const task of ['lint', 'typecheck'].filter((task) => task in scripts)) {
  const result = run(root, 'pnpm', ['run', task])
  if (result.status !== 0) failures.push(`pnpm ${task} failed:\n${result.stdout}${result.stderr}`)
}

const docs = run(root, 'node', ['scripts/check-docs.mjs'])
if (docs.status !== 0) failures.push(docs.stdout + docs.stderr)

if (failures.length > 0) {
  process.stderr.write(`${failures.join('\n')}\nFix these errors before finishing.`)
  process.exit(2)
}
