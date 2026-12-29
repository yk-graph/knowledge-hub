import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AuthPage } from '@/components/auth/auth-page'
import { LogOutButton } from '@/components/auth/log-out-button'
import { PageLink } from '@/components/navigation'
import { Toaster } from '@/components/ui/toast'
import { requireUser } from '@/lib/session'
import { listManagedCompanies } from '@/server/stores/access'

export const instant = false

export const metadata: Metadata = { title: 'KnowledgeHub' }

export default async function HomePage() {
  const user = await requireUser()
  if (user.isSuperAdmin) redirect('/admin/companies')

  const companies = await listManagedCompanies(user)
  if (companies.length === 1) redirect(`/manage/${companies[0].code}`)

  if (companies.length === 0)
    return (
      <AuthPage
        title="Knowledge is coming soon"
        description="Your account is ready. You can read the knowledge of your store here once it opens."
      >
        <LogOutButton />
        <Toaster />
      </AuthPage>
    )

  return (
    <AuthPage title="Choose a company">
      <ul>
        {companies.map(({ code, name }) => (
          <li key={code}>
            <PageLink
              href={`/manage/${code}`}
              className="flex min-h-12 items-center gap-3 rounded-md p-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="min-w-0 flex-1 font-semibold break-words">{name}</span>
              <ChevronRight className="size-5 text-muted-foreground" />
            </PageLink>
          </li>
        ))}
      </ul>
      <LogOutButton />
      <Toaster />
    </AuthPage>
  )
}
