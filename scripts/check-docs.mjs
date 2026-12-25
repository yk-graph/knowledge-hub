import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import path from 'node:path'

const root = realpathSync(path.resolve(import.meta.dirname, '..'))
const errors = []

const listMarkdown = (dir) =>
  readdirSync(path.join(root, dir), { recursive: true })
    .filter((file) => file.endsWith('.md') && !file.startsWith('worktrees'))
    .map((file) => path.join(dir, file))
    .filter((file) => realpathSync(path.join(root, file)) === path.join(root, file))

const packageDocs = ['apps', 'packages']
  .filter((dir) => existsSync(path.join(root, dir)))
  .flatMap((dir) => readdirSync(path.join(root, dir)).map((name) => path.join(dir, name)))
  .map((dir) => path.join(dir, 'CLAUDE.md'))
  .filter((file) => existsSync(path.join(root, file)))

const files = [
  'README.md',
  'CLAUDE.md',
  'REVIEW.md',
  ...packageDocs,
  ...listMarkdown('docs'),
  ...listMarkdown('.claude'),
]

const isPlaceholder = (target) => /[<>*]|NNNN/.test(target)

for (const file of files) {
  const content = readFileSync(path.join(root, file), 'utf8').replace(/```[\s\S]*?```/g, '')

  for (const [, target] of content.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z]+:/i.test(target) || target.startsWith('#') || isPlaceholder(target)) continue
    const resolved = path.resolve(root, path.dirname(file), target.split('#')[0])
    if (!existsSync(resolved)) errors.push(`${file}: broken link "${target}"`)
  }

  for (const [, target] of content.matchAll(/(?<![\w./-])((?:docs|\.claude)\/[\w./-]*\w)/g)) {
    if (isPlaceholder(target)) continue
    if (!existsSync(path.join(root, target))) errors.push(`${file}: missing path "${target}"`)
  }
}

const adrIndex = readFileSync(path.join(root, 'docs/adr/README.md'), 'utf8')
for (const file of readdirSync(path.join(root, 'docs/adr'))) {
  if (!/^\d{4}-.+\.md$/.test(file) || file.startsWith('0000-')) continue
  if (!adrIndex.includes(`(${file})`)) errors.push(`docs/adr/README.md: ${file} is not listed`)
}

if (errors.length > 0) {
  console.error(`Docs check failed:\n${errors.map((error) => `- ${error}`).join('\n')}`)
  process.exit(1)
}

console.log(`Docs check passed (${files.length} files).`)
