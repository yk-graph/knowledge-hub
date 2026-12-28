import { BookOpen } from 'lucide-react'

import { ComingSoon } from '@/components/coming-soon'
import { requireCompany } from '@/lib/session'

export const instant = false

export default async function KnowledgePage({ params }: { params: Promise<{ company: string }> }) {
  await requireCompany((await params).company)
  return (
    <ComingSoon
      title="Knowledge"
      description="Read and improve the knowledge of your stores."
      icon={BookOpen}
    />
  )
}
