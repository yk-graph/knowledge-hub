import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

import { StoreTabs } from '@/components/manage/store-tabs'
import { Loading, TextSkeleton } from '@/components/shared/skeletons'
import { buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { requireStore } from '@/lib/session'
import { timeZoneDetail } from '@/lib/time-zones'

type Params = Promise<{ company: string; store: string }>

async function StoreHeading({ params }: { params: Params }) {
  const codes = await params
  const { company, store } = await requireStore(codes.company, codes.store)

  return (
    <>
      <Link
        href={`/manage/${company.code}`}
        className={cn(
          buttonVariants({ variant: 'link', size: 'lg' }),
          'self-start has-[>svg]:pl-0',
        )}
      >
        <ChevronLeft />
        Stores
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold break-words">{store.name}</h1>
        <p className="text-sm text-muted-foreground">
          {`Code: ${store.code} · ${timeZoneDetail(store.timezone)}`}
        </p>
      </div>
      <StoreTabs company={company.code} store={store.code} />
    </>
  )
}

function StoreHeadingSkeleton() {
  return (
    <Loading className="flex flex-col gap-5 lg:gap-6">
      <Skeleton className="my-3 h-4 w-20" />
      <TextSkeleton />
      <Skeleton className="h-12 w-full max-w-87.5 rounded-lg" />
    </Loading>
  )
}

export default function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Params
}) {
  return (
    <>
      <Suspense fallback={<StoreHeadingSkeleton />}>
        <StoreHeading params={params} />
      </Suspense>
      {children}
    </>
  )
}
