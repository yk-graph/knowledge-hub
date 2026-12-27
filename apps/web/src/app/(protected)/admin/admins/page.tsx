import { Shield } from 'lucide-react'

import { ComingSoon } from '@/components/admin/coming-soon'
import { requireSuperAdmin } from '@/lib/session'

export const instant = false

export default async function AdminsPage() {
  await requireSuperAdmin()
  return <ComingSoon title="Admins" description="Add other super admins." icon={Shield} />
}
