import type { Metadata } from 'next'
import { Suspense } from 'react'

import { ManageHeader, ManageSidebar } from '@/components/manage/manage-menu'
import { MenuSkeleton } from '@/components/shared/skeletons'
import { Toaster } from '@/components/ui/toast'
import { requireCompany } from '@/lib/session'

export const metadata: Metadata = { title: 'Manage | KnowledgeHub' }

async function ManageMenu({ params }: { params: Promise<{ company: string }> }) {
  const { company } = await requireCompany((await params).company)
  const menu = { code: company.code, name: company.name }

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r lg:block">
        <ManageSidebar company={menu} />
      </aside>
      <ManageHeader company={menu} />
    </>
  )
}

export default function ManageLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ company: string }>
}) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <Suspense fallback={<MenuSkeleton />}>
        <ManageMenu params={params} />
      </Suspense>
      <main className="flex min-w-0 flex-1 flex-col gap-5 p-5 lg:gap-6 lg:px-6 lg:py-8">
        {children}
      </main>
      <Toaster className="lg:left-[calc(50%+7.5rem)]" />
    </div>
  )
}
