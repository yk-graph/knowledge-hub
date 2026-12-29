import { Loading, TextSkeleton } from '@/components/shared/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

const pageClassName =
  'mx-auto flex min-h-dvh w-full max-w-100 flex-col justify-center gap-6 p-5 sm:p-6'

export function AuthPage({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <main className={pageClassName}>
      <div className="flex flex-col gap-1">
        <p className="text-lg/7 font-semibold text-primary">KnowledgeHub</p>
        <h1 className="text-2xl font-bold break-words">{title}</h1>
        {description && <p className="break-words text-muted-foreground">{description}</p>}
      </div>
      {children}
    </main>
  )
}

export function AuthPageSkeleton() {
  return (
    <main className={pageClassName}>
      <p className="text-lg/7 font-semibold text-primary">KnowledgeHub</p>
      <Loading className="flex flex-col gap-6">
        <TextSkeleton />
        <Skeleton className="h-12 w-full rounded-md" />
        <Skeleton className="h-12 w-full rounded-md" />
      </Loading>
    </main>
  )
}
