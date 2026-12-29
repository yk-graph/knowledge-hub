import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'

import { StoreTabs } from '@/components/manage/store-tabs'
import { PageLink } from '@/components/navigation'
import { buttonVariants } from '@/components/ui/button'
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
      <PageLink
        href={`/manage/${company.code}`}
        className={cn(
          buttonVariants({ variant: 'link', size: 'lg' }),
          'self-start has-[>svg]:pl-0',
        )}
      >
        <ChevronLeft />
        Stores
      </PageLink>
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
