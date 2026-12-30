import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.doUnmock('@/server/lib/db')
  vi.resetModules()
})

test('shows the service introduction without a session or the database', async () => {
  vi.stubEnv('CONTACT_EMAIL', 'hello@example.com')
  vi.doMock('@/server/lib/db', () => {
    throw new Error('The service introduction must not use the database.')
  })
  const { default: IntroductionPage } = await import('@/app/(public)/page')

  const html = renderToStaticMarkup(createElement(IntroductionPage))

  expect(html).toContain('built by everyone.')
  expect(html).toContain('href="mailto:hello@example.com"')
  expect(html).toContain('href="/login"')
})

test('gives the service introduction a preview for links', async () => {
  vi.stubEnv('APP_URL', 'https://knowledgehub.example')
  const { generateMetadata } = await import('@/app/(public)/page')

  const { metadataBase, openGraph, robots } = generateMetadata()

  expect(metadataBase?.toString()).toBe('https://knowledgehub.example/')
  expect(openGraph).toMatchObject({
    title: expect.stringContaining('KnowledgeHub'),
    description: expect.any(String),
    images: [{ url: '/images/introduction/link-preview.jpg', width: 1200, height: 630 }],
  })
  expect(robots).toBeUndefined()
})

test('keeps logging in and invitations out of search engines', async () => {
  const { metadata: login } = await import('@/app/(public)/login/page')
  const { metadata: invitation } = await import('@/app/(public)/invitations/[token]/page')

  expect(login.robots).toEqual({ index: false })
  expect(invitation.robots).toEqual({ index: false })
})
