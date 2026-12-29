import { Building2, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

import { NewCompanyDialog } from '@/components/admin/new-company-dialog'
import { InvitationBadge } from '@/components/shared/invitation-badge'
import { TableSkeleton } from '@/components/shared/skeletons'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { requireSuperAdmin } from '@/lib/session'
import { listCompanies, type CompanySummary, type Owner } from '@/server/companies/companies'

const columns =
  'lg:grid lg:grid-cols-[10rem_6.875rem_3.125rem_minmax(0,1fr)_5.625rem_1.25rem] lg:gap-x-4 lg:px-4'

const phoneDetail = (owner: Owner) => {
  switch (owner.status) {
    case 'not_invited':
      return 'No owner · Not invited'
    case 'invited':
      return `${owner.email} · Invited`
    case 'expired':
      return `${owner.email} · Expired`
    case 'joined':
      return `${owner.email} · Joined`
  }
}

function CompanyRow({ company }: { company: CompanySummary }) {
  const { code, name, storeCount, owner } = company
  return (
    <li>
      <Link
        href={`/admin/companies/${code}`}
        className={`${columns} flex items-center gap-3 p-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset max-lg:rounded-md lg:min-h-16 lg:border-b lg:py-2`}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-semibold max-lg:break-words lg:truncate">{name}</span>
          <span className="text-sm break-words text-muted-foreground lg:hidden">
            {phoneDetail(owner)}
          </span>
        </div>
        <span className="truncate text-sm text-muted-foreground max-lg:hidden">{code}</span>
        <span className="text-sm max-lg:hidden">{storeCount}</span>
        <span className="truncate text-sm max-lg:hidden">
          {owner.status === 'not_invited' ? '—' : owner.email}
        </span>
        <span className="max-lg:hidden">
          <InvitationBadge status={owner.status} />
        </span>
        <ChevronRight className="size-5 shrink-0 max-lg:text-muted-foreground" />
      </Link>
    </li>
  )
}

async function Companies() {
  const companies = await listCompanies(await requireSuperAdmin())

  if (companies.length === 0)
    return (
      <>
        <h1 className="text-2xl font-bold">Companies</h1>
        <div className="flex flex-1 items-center justify-center">
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <Building2 />
              </EmptyMedia>
              <EmptyTitle>No companies yet</EmptyTitle>
              <EmptyDescription>
                Add a company first. Then you can invite its owner.
              </EmptyDescription>
            </EmptyHeader>
            <NewCompanyDialog first />
          </Empty>
        </div>
      </>
    )

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Companies</h1>
        <NewCompanyDialog />
      </div>
      <div>
        <div
          className={`${columns} hidden border-b pb-2 text-sm font-medium text-muted-foreground`}
        >
          <span>Company</span>
          <span>Code</span>
          <span>Stores</span>
          <span>Owner</span>
          <span>Invitation</span>
        </div>
        <ul>
          {companies.map((company) => (
            <CompanyRow key={company.code} company={company} />
          ))}
        </ul>
      </div>
    </>
  )
}

export default function CompaniesPage() {
  return (
    <Suspense
      fallback={
        <>
          <h1 className="flex min-h-10 items-center text-2xl font-bold">Companies</h1>
          <TableSkeleton />
        </>
      }
    >
      <Companies />
    </Suspense>
  )
}
