import path from 'node:path'

import { checkoutOf, readInput, relativeTo, run } from './lib.mjs'

const input = await readInput()
const filePath = input.tool_input?.file_path
if (!filePath) process.exit(0)

const root = checkoutOf(path.dirname(filePath))
if (!root) process.exit(0)

const relativePath = relativeTo(root, filePath)
if (!/(^|\/)prisma\/migrations\/(?!app\/refs\/)/.test(relativePath)) process.exit(0)

const merged = run(root, 'git', ['cat-file', '-e', `origin/develop:${relativePath}`])
if (merged.status === 0) {
  process.stderr.write(
    `${relativePath} is already merged into develop. Never edit a merged migration; create a new one.`,
  )
  process.exit(2)
}
