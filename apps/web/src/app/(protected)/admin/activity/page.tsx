import { Activity } from 'lucide-react'
import { Suspense } from 'react'

import { ComingSoon } from '@/components/shared/coming-soon'
import { requireSuperAdmin } from '@/lib/session'

async function ActivityContent() {
  await requireSuperAdmin()
  return (
    <ComingSoon
      title="Activity"
      description="See who viewed what, and how often."
      icon={Activity}
    />
  )
}

export default function ActivityPage() {
  return (
    <Suspense fallback={<h1 className="text-2xl font-bold">Activity</h1>}>
      <ActivityContent />
    </Suspense>
  )
}
