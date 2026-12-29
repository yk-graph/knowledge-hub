'use client'

import { useTransition } from 'react'

import { LoadingOverlay } from '@/components/loading-overlay'
import { buttonVariants } from '@/components/ui/button'
import { logOut } from '@/lib/log-out'

export function LogOutTrigger(props: Omit<React.ComponentProps<'button'>, 'type' | 'onClick'>) {
  const [pending, startTransition] = useTransition()

  return (
    <>
      <button type="button" {...props} onClick={() => startTransition(logOut)} />
      {pending && <LoadingOverlay />}
    </>
  )
}

export function LogOutButton() {
  return (
    <LogOutTrigger className={buttonVariants({ variant: 'outline', size: 'lg' })}>
      Log out
    </LogOutTrigger>
  )
}
