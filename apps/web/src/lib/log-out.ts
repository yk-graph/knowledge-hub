import { toast } from '@/components/ui/toast'
import { authClient } from '@/lib/auth-client'
import { leaveTo } from '@/lib/leave-to'

export const logOut = async () => {
  const result = await authClient.signOut().catch(() => ({ error: true }))
  if (result.error) {
    toast.add({ title: 'Could not log out. Try again.' })
    return
  }
  await leaveTo('/login')
}
