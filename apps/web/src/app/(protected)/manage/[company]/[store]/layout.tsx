import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'

import { StoreTabs } from '@/components/manage/store-tabs'
import { requireStore } from '@/lib/session'
import { timeZoneDetail } from '@/lib/time-zones'

export const instant = false

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ company: string; store: string }>
}) {
  const codes = await params
  const { company, store } = await requireStore(codes.company, codes.store)

  return (
    <>
      <Link
        href={`/manage/${company.code}`}
        className="flex h-12 items-center gap-2 self-start rounded-md pr-4 text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring"
      >
        <ChevronLeft className="size-5" />
        Stores
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold break-words">{store.name}</h1>
        <p className="text-sm text-muted-foreground">
          {`Code: ${store.code} · ${timeZoneDetail(store.timezone)}`}
        </p>
      </div>
      <StoreTabs company={company.code} store={store.code} />
      {children}
    </>
  )
}
