import type { Metadata } from 'next'

import { ManageHeader, ManageSidebar } from '@/components/manage/manage-menu'
import { Toaster } from '@/components/ui/toast'
import { requireCompany } from '@/lib/session'

export const instant = false

export const metadata: Metadata = { title: 'Manage | KnowledgeHub' }

export default async function ManageLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ company: string }>
}) {
  const { company } = await requireCompany((await params).company)
  const menu = { code: company.code, name: company.name }

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r lg:block">
        <ManageSidebar company={menu} />
      </aside>
      <ManageHeader company={menu} />
      <main className="flex min-w-0 flex-1 flex-col gap-5 p-5 lg:gap-6 lg:px-6 lg:py-8">
        {children}
      </main>
      <Toaster className="lg:left-[calc(50%+7.5rem)]" />
    </div>
  )
}
