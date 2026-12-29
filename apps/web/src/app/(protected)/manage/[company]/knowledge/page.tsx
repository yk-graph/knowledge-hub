import { BookOpen } from 'lucide-react'
import { Suspense } from 'react'

import { ComingSoon } from '@/components/shared/coming-soon'
import { requireCompany } from '@/lib/session'

async function KnowledgeContent({ params }: { params: Promise<{ company: string }> }) {
  await requireCompany((await params).company)
  return (
    <ComingSoon
      title="Knowledge"
      description="Read and improve the knowledge of your stores."
      icon={BookOpen}
    />
  )
}

export default function KnowledgePage({ params }: { params: Promise<{ company: string }> }) {
  return (
    <Suspense fallback={<h1 className="text-2xl font-bold">Knowledge</h1>}>
      <KnowledgeContent params={params} />
    </Suspense>
  )
}
