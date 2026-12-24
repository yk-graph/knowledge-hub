import { spawnSync } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import path from 'node:path'
import { stdin } from 'node:process'

export const readInput = async () => {
  let raw = ''
  for await (const chunk of stdin) raw += chunk
  return JSON.parse(raw)
}

export const run = (cwd, command, args) =>
  spawnSync(command, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32' })

// CLAUDE_PROJECT_DIR can stay on the main checkout while Claude works in a worktree,
// so the checkout is found from the directory being worked in.
export const checkoutOf = (dir) => {
  let current = dir
  while (!existsSync(current)) current = path.dirname(current)
  const result = run(current, 'git', ['rev-parse', '--show-toplevel'])
  return result.status === 0 ? realpathSync(result.stdout.trim()) : null
}

export const relativeTo = (root, filePath) => {
  let existing = filePath
  while (!existsSync(existing)) existing = path.dirname(existing)
  const real = path.join(realpathSync(existing), path.relative(existing, filePath))
  return path.relative(root, real).split(path.sep).join('/')
}
