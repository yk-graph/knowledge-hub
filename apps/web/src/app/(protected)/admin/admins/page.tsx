import { Shield } from 'lucide-react'
import { Suspense } from 'react'

import { ComingSoon } from '@/components/shared/coming-soon'
import { requireSuperAdmin } from '@/lib/session'

async function AdminsContent() {
  await requireSuperAdmin()
  return <ComingSoon title="Admins" description="Add other super admins." icon={Shield} />
}

export default function AdminsPage() {
  return (
    <Suspense fallback={<h1 className="text-2xl font-bold">Admins</h1>}>
      <AdminsContent />
    </Suspense>
  )
}
