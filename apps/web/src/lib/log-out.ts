import { toast } from '@/components/ui/toast'
import { authClient } from '@/lib/auth-client'

export const logOut = async () => {
  const result = await authClient.signOut().catch(() => ({ error: true }))
  if (result.error) {
    toast.add({ title: 'Could not log out. Try again.' })
    return
  }
  window.location.replace('/login')
}
