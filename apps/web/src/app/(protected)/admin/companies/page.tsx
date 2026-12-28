import { Building2, ChevronRight } from 'lucide-react'
import Link from 'next/link'

import { NewCompanyDialog } from '@/components/admin/new-company-dialog'
import { InvitationBadge } from '@/components/invitation-badge'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { requireSuperAdmin } from '@/lib/session'
import { listCompanies, type CompanySummary } from '@/server/companies/companies'

export const instant = false

const columns =
  'grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-4 px-2 lg:grid-cols-[10rem_6.875rem_3.125rem_minmax(0,1fr)_5.625rem_1.25rem] lg:px-4'

function CompanyRow({ company }: { company: CompanySummary }) {
  const { code, name, storeCount, owner } = company
  return (
    <li>
      <Link
        href={`/admin/companies/${code}`}
        className={`${columns} min-h-16 border-b py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset`}
      >
        <span className="truncate font-semibold">{name}</span>
        <span className="hidden truncate text-sm text-muted-foreground lg:block">{code}</span>
        <span className="hidden text-sm lg:block">{storeCount}</span>
        <span className="row-start-2 truncate text-sm max-lg:text-muted-foreground lg:row-start-auto">
          {owner.status === 'not_invited' ? '—' : owner.email}
        </span>
        <span className="max-lg:row-span-2 max-lg:row-start-1">
          <InvitationBadge status={owner.status} />
        </span>
        <ChevronRight className="size-5 max-lg:row-span-2 max-lg:row-start-1" />
      </Link>
    </li>
  )
}

export default async function CompaniesPage() {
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
          className={`${columns} border-b pb-2 text-sm font-medium text-muted-foreground max-lg:hidden`}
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
