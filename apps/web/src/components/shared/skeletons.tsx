import { cn } from 'cn'

import { Row, RowList } from '@/components/shared/section'
import { Skeleton } from '@/components/ui/skeleton'

const threeRows = [1, 2, 3]

export function Loading({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">Loading</span>
      {children}
    </div>
  )
}

export function TextSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col gap-1', className)}>
      <Skeleton className="my-1 h-4 w-40 max-w-full" />
      <Skeleton className="my-0.5 h-4 w-60 max-w-full" />
    </div>
  )
}

export function TableSkeleton() {
  return (
    <Loading>
      <div className="hidden border-b pb-2 lg:block lg:px-4">
        <Skeleton className="my-0.5 h-4 w-80" />
      </div>
      {threeRows.map((row) => (
        <div key={row} className="flex items-center p-3 lg:min-h-16 lg:border-b lg:px-4 lg:py-2">
          <TextSkeleton className="lg:hidden" />
          <Skeleton className="h-4 w-full max-lg:hidden" />
        </div>
      ))}
    </Loading>
  )
}

export function RowListSkeleton({ avatar = false }: { avatar?: boolean }) {
  return (
    <Loading>
      <RowList>
        {threeRows.map((row) => (
          <Row key={row}>
            {avatar && <Skeleton className="size-10 shrink-0 rounded-full" />}
            <TextSkeleton />
          </Row>
        ))}
      </RowList>
    </Loading>
  )
}

export function CardSkeleton() {
  return (
    <Loading className="rounded-lg border bg-card p-4">
      <TextSkeleton />
    </Loading>
  )
}

export function MenuSkeleton() {
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r px-4 py-5 lg:block">
        <div className="px-3">
          <p className="text-lg/7 font-semibold text-primary">KnowledgeHub</p>
          <Skeleton className="h-4 w-24" />
        </div>
        <Loading className="mt-6 flex flex-col gap-1">
          {threeRows.map((row) => (
            <div key={row} className="flex h-11 items-center px-3">
              <Skeleton className="h-5 w-full" />
            </div>
          ))}
        </Loading>
      </aside>
      <header className="sticky top-0 z-10 h-14 bg-primary lg:hidden" />
    </>
  )
}
