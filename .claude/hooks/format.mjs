import { existsSync } from 'node:fs'
import path from 'node:path'

import { checkoutOf, readInput, run } from './lib.mjs'

const input = await readInput()
const filePath = input.tool_input?.file_path
if (!filePath) process.exit(0)

const root = checkoutOf(path.dirname(filePath))
if (!root || !existsSync(path.join(root, 'node_modules/.bin/prettier'))) process.exit(0)

const result = run(root, 'node_modules/.bin/prettier', ['--write', '--ignore-unknown', filePath])
if (result.status !== 0) {
  process.stderr.write(`Prettier failed for ${filePath}:\n${result.stderr}`)
  process.exit(2)
}
