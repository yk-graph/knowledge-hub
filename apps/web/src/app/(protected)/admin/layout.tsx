import type { Metadata } from 'next'

import { AdminMenu, AdminMenuSheet } from '@/components/admin/admin-menu'
import { Toaster } from '@/components/ui/toast'
import { requireSuperAdmin } from '@/lib/session'

export const instant = false

export const metadata: Metadata = { title: 'Super admin | KnowledgeHub' }

export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  await requireSuperAdmin()

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r lg:block">
        <AdminMenu />
      </aside>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b bg-background px-2 lg:hidden">
        <AdminMenuSheet />
        <p className="text-lg/7 font-semibold text-primary">KnowledgeHub</p>
      </header>
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
        {children}
      </main>
      <Toaster className="lg:left-[calc(50%+7.5rem)]" />
    </div>
  )
}
