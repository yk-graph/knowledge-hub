'use client'

import { cn } from 'cn'
import { usePathname } from 'next/navigation'

import { PageLink } from '@/components/navigation'

const tabs = [
  { page: 'members', label: 'Members' },
  { page: 'categories', label: 'Categories' },
] as const

export function StoreTabs({ company, store }: { company: string; store: string }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Store" className="flex w-full max-w-87.5 rounded-lg bg-muted p-1">
      {tabs.map(({ page, label }) => {
        const href = `/manage/${company}/${store}/${page}`
        const active = pathname === href
        return (
          <PageLink
            key={page}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative flex h-10 flex-1 items-center justify-center rounded-md px-4 text-sm font-medium outline-none after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:ring-3 focus-visible:ring-ring',
              active ? 'bg-background' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </PageLink>
        )
      })}
    </nav>
  )
}
