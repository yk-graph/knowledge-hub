import { ChevronRight, Store } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { InvitationBadge } from '@/components/shared/invitation-badge'
import { AddStoreDialog } from '@/components/manage/add-store-dialog'
import { TableSkeleton } from '@/components/shared/skeletons'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { requireCompany } from '@/lib/session'
import { listStores, type StoreManager, type StoreSummary } from '@/server/stores/stores'

const columns =
  'lg:grid lg:grid-cols-[10rem_6.875rem_minmax(0,1fr)_5.625rem_1.25rem] lg:gap-x-4 lg:px-4'

const managerNames = (manager: StoreManager) => {
  if (manager.status === 'not_invited') return null
  return manager.status === 'joined' ? manager.names.join(', ') : manager.email
}

const phoneDetail = (manager: StoreManager) => {
  const name = managerNames(manager)
  switch (manager.status) {
    case 'not_invited':
      return 'No manager · Not invited'
    case 'invited':
      return `${name} · Invited`
    case 'expired':
      return `${name} · Expired`
    case 'joined':
      return `${name} · Joined`
  }
}

function StoreRow({ company, store }: { company: string; store: StoreSummary }) {
  const { code, name, manager } = store
  return (
    <li>
      <Link
        href={`/manage/${company}/${code}/members`}
        className={`${columns} flex items-center gap-3 p-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset max-lg:rounded-md lg:min-h-16 lg:border-b lg:py-2`}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate font-semibold">{name}</span>
          <span className="truncate text-sm text-muted-foreground lg:hidden">
            {phoneDetail(manager)}
          </span>
        </div>
        <span className="truncate text-sm text-muted-foreground max-lg:hidden">{code}</span>
        <span className="truncate text-sm max-lg:hidden">{managerNames(manager) ?? '—'}</span>
        <span className="max-lg:hidden">
          <InvitationBadge status={manager.status} />
        </span>
        <ChevronRight className="size-5 shrink-0 max-lg:text-muted-foreground" />
      </Link>
    </li>
  )
}

async function Stores({ params }: { params: Promise<{ company: string }> }) {
  const { user, company } = await requireCompany((await params).company)
  const result = await listStores(user, company.code)
  if (!result) notFound()
  const { canAddStores, stores } = result

  if (stores.length === 0)
    return (
      <>
        <h1 className="text-2xl font-bold">Stores</h1>
        <div className="flex flex-1 items-center justify-center">
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <Store />
              </EmptyMedia>
              <EmptyTitle>Add your first store</EmptyTitle>
              <EmptyDescription>
                Knowledge and staff belong to a store. You can add more stores later.
              </EmptyDescription>
            </EmptyHeader>
            <AddStoreDialog company={company.code} first />
          </Empty>
        </div>
      </>
    )

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Stores</h1>
        {canAddStores && <AddStoreDialog company={company.code} />}
      </div>
      <div>
        <div
          className={`${columns} hidden border-b pb-2 text-sm font-medium text-muted-foreground`}
        >
          <span>Store</span>
          <span>Code</span>
          <span>Manager</span>
          <span>Invitation</span>
        </div>
        <ul>
          {stores.map((store) => (
            <StoreRow key={store.code} company={company.code} store={store} />
          ))}
        </ul>
      </div>
    </>
  )
}

export default function StoresPage({ params }: { params: Promise<{ company: string }> }) {
  return (
    <Suspense
      fallback={
        <>
          <h1 className="flex min-h-10 items-center text-2xl font-bold">Stores</h1>
          <TableSkeleton />
        </>
      }
    >
      <Stores params={params} />
    </Suspense>
  )
}
