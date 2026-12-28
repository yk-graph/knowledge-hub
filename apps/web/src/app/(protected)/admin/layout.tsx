import type { Metadata } from 'next'

import { AdminHeader, AdminSidebar } from '@/components/admin/admin-menu'
import { Toaster } from '@/components/ui/toast'
import { requireSuperAdmin } from '@/lib/session'

export const instant = false

export const metadata: Metadata = { title: 'Super admin | KnowledgeHub' }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin()

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r lg:block">
        <AdminSidebar />
      </aside>
      <AdminHeader />
      <main className="flex min-w-0 flex-1 flex-col gap-5 p-5 lg:gap-6 lg:px-6 lg:py-8">
        {children}
      </main>
      <Toaster className="max-lg:bottom-4 lg:left-[calc(50%+7.5rem)]" />
    </div>
  )
}
