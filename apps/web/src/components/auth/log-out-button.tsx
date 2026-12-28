'use client'

import { Button } from '@/components/ui/button'
import { logOut } from '@/lib/log-out'

export function LogOutButton() {
  return (
    <Button variant="outline" size="lg" onClick={logOut}>
      Log out
    </Button>
  )
}
