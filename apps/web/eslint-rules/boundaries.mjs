import path from 'node:path'

const isPackage = (source, names) =>
  names.some((name) => source === name || source.startsWith(`${name}/`))

const isPrisma = (source) => source === 'prisma' || source.startsWith('@prisma/')

const srcPathOf = (filename) => {
  const file = filename.split(path.sep).join('/')
  const index = file.lastIndexOf('/src/')
  return index === -1 ? null : file.slice(index + '/src/'.length)
}

const resolveInSrc = (source, file) => {
  if (source.startsWith('@/')) return path.posix.normalize(source.slice(2))
  if (source.startsWith('.')) return path.posix.join(path.posix.dirname(file), source)
  return null
}

const isInside = (target, dir) => target === dir || target?.startsWith(`${dir}/`)

export const boundaries = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      serverImportsFramework:
        'src/server/ must not import "{{source}}". Business rules stay free of React, Next.js, and screens.',
      prismaOutsideServer: 'Only src/server/ may import "{{source}}".',
      codeInApp:
        'src/app/ holds only .tsx files and the route handlers in api/. Put this in src/actions/, src/lib/, or src/server/.',
      validationImports:
        'src/validation/ must not import "{{source}}". It holds only rules about input, so the server and the browser can share them.',
      clientImportsServer: 'Client Components must not import "{{source}}" from src/server/.',
    },
  },
  create(context) {
    const file = srcPathOf(context.filename)
    if (!file) return {}

    const inServer = isInside(file, 'server')
    const isClient = context.sourceCode.ast.body.some(
      (node) => node.type === 'ExpressionStatement' && node.directive === 'use client',
    )

    const check = (node) => {
      const source = node.source?.value
      if (typeof source !== 'string') return
      const target = resolveInSrc(source, file)
      const report = (messageId) =>
        context.report({ node: node.source, messageId, data: { source } })

      if (isInside(file, 'validation')) {
        const isTest = file.endsWith('.test.ts')
        const isAllowed = isInside(target, 'validation') || isPackage(source, ['zod'])
        if (!isAllowed && !isTest) report('validationImports')
        return
      }
      if (inServer) {
        const isFramework = isPackage(source, ['react', 'react-dom', 'next'])
        const isScreen = ['app', 'components', 'actions'].some((dir) => isInside(target, dir))
        if (isFramework || isScreen) report('serverImportsFramework')
        return
      }
      if (isPrisma(source)) report('prismaOutsideServer')
      if (isClient && isInside(target, 'server')) report('clientImportsServer')
    }

    return {
      Program(node) {
        if (isInside(file, 'app') && !isInside(file, 'app/api') && !file.endsWith('.tsx'))
          context.report({ node, messageId: 'codeInApp' })
      },
      ImportDeclaration: check,
      ImportExpression: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
    }
  },
}
