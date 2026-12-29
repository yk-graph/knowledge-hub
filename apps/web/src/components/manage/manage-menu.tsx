'use client'

import { cn } from 'cn'
import { BookOpen, LogOut, Menu, Store, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { LogOutTrigger } from '@/components/auth/log-out-button'
import { PageLink } from '@/components/navigation'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

type Company = { code: string; name: string }

const useItems = ({ code }: Company) => {
  const pathname = usePathname()
  const stores = `/manage/${code}`
  const knowledge = `${stores}/knowledge`
  const inKnowledge = pathname === knowledge
  return [
    { href: stores, label: 'Stores', icon: Store, active: !inKnowledge },
    { href: knowledge, label: 'Knowledge', icon: BookOpen, active: inKnowledge },
  ]
}

const sidebarItem =
  'relative flex h-11 w-full items-center gap-3 rounded-md px-3 text-sm font-medium outline-none after:absolute after:inset-x-0 after:-inset-y-0.5 hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring [&_svg]:size-5'

export function ManageSidebar({ company }: { company: Company }) {
  return (
    <div className="flex h-full flex-col gap-6 px-4 py-5">
      <div className="px-3">
        <p className="text-lg/7 font-semibold text-primary">KnowledgeHub</p>
        <p className="text-xs break-words text-muted-foreground">{company.name}</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {useItems(company).map(({ href, label, icon: Icon, active }) => (
          <PageLink
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(sidebarItem, active && 'bg-accent text-accent-foreground')}
          >
            <Icon className={cn(!active && 'text-muted-foreground')} />
            {label}
          </PageLink>
        ))}
      </nav>
      <LogOutTrigger className={sidebarItem}>
        <LogOut className="text-muted-foreground" />
        Log out
      </LogOutTrigger>
    </div>
  )
}

const sheetItem =
  'flex h-12 w-full items-center rounded-md px-3 font-semibold outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring'

export function ManageHeader({ company }: { company: Company }) {
  const [open, setOpen] = useState(false)
  const items = useItems(company)

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-2 bg-primary pr-2 pl-5 text-primary-foreground lg:hidden">
      <p className="truncate font-semibold">{company.name}</p>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open menu"
              className="focus-visible:ring-primary-foreground"
            />
          }
        >
          <Menu />
        </SheetTrigger>
        <SheetContent side="right" className="w-73 gap-2 px-2 py-2">
          <div className="flex items-center justify-between gap-2 pl-3">
            <SheetTitle className="truncate font-semibold">{company.name}</SheetTitle>
            <SheetClose render={<Button variant="ghost" size="icon" aria-label="Close menu" />}>
              <X />
            </SheetClose>
          </div>
          <nav>
            {items.map(({ href, label, active }) => (
              <PageLink
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={sheetItem}
              >
                {label}
              </PageLink>
            ))}
            <LogOutTrigger className={sheetItem}>Log out</LogOutTrigger>
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  )
}
