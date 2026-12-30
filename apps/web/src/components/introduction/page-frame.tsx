import { cn } from 'cn'
import { BookOpen } from 'lucide-react'
import Link from 'next/link'

import { ContactAddress } from '@/components/introduction/contact-link'
import { containerClassName } from '@/components/introduction/section'
import { buttonVariants } from '@/components/ui/button'

function Name() {
  return (
    <Link
      href="/"
      className="relative flex w-fit items-center gap-2 rounded-sm text-lg/7 font-semibold outline-none after:absolute after:inset-x-0 after:-inset-y-2.5 focus-visible:ring-3 focus-visible:ring-ring"
    >
      <BookOpen className="size-5.5 text-primary" />
      KnowledgeHub
    </Link>
  )
}

export function TopBar() {
  return (
    <header className="bg-warm">
      <div className={`${containerClassName} flex h-18 items-center justify-between`}>
        <Name />
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: 'outline', size: 'lg' }),
            'max-md:h-12 max-md:px-4',
          )}
        >
          Log in
        </Link>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="bg-muted">
      <div
        className={`${containerClassName} flex flex-col gap-4 pt-7 pb-8 md:flex-row md:items-center md:justify-between md:pb-7`}
      >
        <Name />
        <ContactAddress className="text-muted-foreground" />
      </div>
    </footer>
  )
}
