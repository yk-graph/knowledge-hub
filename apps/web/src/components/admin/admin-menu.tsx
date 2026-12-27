'use client'

import { cn } from 'cn'
import { Activity, Building2, LogOut, Menu, Shield } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { toast } from '@/components/ui/toast'
import { authClient } from '@/lib/auth-client'

const items = [
  { href: '/admin/companies', label: 'Companies', icon: Building2 },
  { href: '/admin/activity', label: 'Activity', icon: Activity },
  { href: '/admin/admins', label: 'Admins', icon: Shield },
] as const

const itemClassName =
  'relative flex h-11 w-full items-center gap-3 rounded-md px-3 text-sm font-medium outline-none after:absolute after:inset-x-0 after:-inset-y-0.5 hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring [&_svg]:size-5'

export function AdminMenu({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  const logOut = async () => {
    const result = await authClient.signOut().catch(() => ({ error: true }))
    if (result.error) {
      toast.add({ title: 'Could not log out. Try again.' })
      return
    }
    // A full load, because the router keeps pages from before the session changed.
    window.location.replace('/login')
  }

  return (
    <div className="flex h-full flex-col gap-6 px-4 py-5">
      <div className="px-3">
        <p className="text-lg/7 font-semibold text-primary">KnowledgeHub</p>
        <p className="text-xs text-muted-foreground">Super admin</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(itemClassName, active && 'bg-accent text-accent-foreground')}
            >
              <Icon className={cn(!active && 'text-muted-foreground')} />
              {label}
            </Link>
          )
        })}
      </nav>
      <button type="button" onClick={logOut} className={itemClassName}>
        <LogOut className="text-muted-foreground" />
        Log out
      </button>
    </div>
  )
}

export function AdminMenuSheet() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
        <Menu />
      </SheetTrigger>
      <SheetContent>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <AdminMenu onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}
