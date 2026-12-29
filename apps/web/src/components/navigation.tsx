'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createContext, use, useTransition } from 'react'

import { LoadingOverlay } from '@/components/loading-overlay'

const NavigationContext = createContext<(href: string) => void>(() => {})

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const navigate = (href: string) => startTransition(() => router.push(href))

  return (
    <NavigationContext value={navigate}>
      {children}
      {pending && <LoadingOverlay />}
    </NavigationContext>
  )
}

export function PageLink({
  href,
  ...props
}: Omit<React.ComponentProps<typeof Link>, 'href' | 'onNavigate'> & { href: string }) {
  const navigate = use(NavigationContext)

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault()
        navigate(href)
      }}
    />
  )
}
