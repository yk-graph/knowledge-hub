'use client'

import { LogOut } from 'lucide-react'
import { useTransition } from 'react'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { logOut } from '@/lib/log-out'

export function LogOutItem({ className, icon = false }: { className: string; icon?: boolean }) {
  const [pending, startTransition] = useTransition()

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(logOut)}
      className={className}
    >
      {icon && !pending && <LogOut className="text-muted-foreground" />}
      {icon && pending && <Spinner />}
      Log out
      {!icon && pending && <Spinner className="ml-2" />}
    </button>
  )
}

export function LogOutButton() {
  const [pending, startTransition] = useTransition()

  return (
    <Button variant="outline" size="lg" loading={pending} onClick={() => startTransition(logOut)}>
      Log out
    </Button>
  )
}
