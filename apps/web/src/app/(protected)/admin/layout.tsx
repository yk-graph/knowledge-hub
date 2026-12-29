import type { Metadata } from 'next'
import { Suspense } from 'react'

import { AdminHeader, AdminSidebar } from '@/components/admin/admin-menu'
import { MenuSkeleton } from '@/components/shared/skeletons'
import { Toaster } from '@/components/ui/toast'
import { requireSuperAdmin } from '@/lib/session'

export const metadata: Metadata = { title: 'Super admin | KnowledgeHub' }

async function AdminMenu() {
  await requireSuperAdmin()

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r lg:block">
        <AdminSidebar />
      </aside>
      <AdminHeader />
    </>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <Suspense fallback={<MenuSkeleton />}>
        <AdminMenu />
      </Suspense>
      <main className="flex min-w-0 flex-1 flex-col gap-5 p-5 lg:gap-6 lg:px-6 lg:py-8">
        {children}
      </main>
      <Toaster className="max-lg:bottom-4 lg:left-[calc(50%+7.5rem)]" />
    </div>
  )
}
