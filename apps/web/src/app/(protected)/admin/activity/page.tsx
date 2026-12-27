import { Activity } from 'lucide-react'

import { ComingSoon } from '@/components/admin/coming-soon'

import { requireSuperAdmin } from '../session'

export const instant = false

export default async function ActivityPage() {
  await requireSuperAdmin()
  return (
    <ComingSoon
      title="Activity"
      description="See who viewed what, and how often."
      icon={Activity}
    />
  )
}
