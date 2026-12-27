import { cn } from 'cn'

function Empty({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty"
      className={cn(
        'flex w-full max-w-87.5 flex-col items-center gap-6 p-6 text-center',
        className,
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-header"
      className={cn('flex w-full flex-col items-center gap-2', className)}
      {...props}
    />
  )
}

function EmptyMedia({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-media"
      className={cn(
        'flex size-12 items-center justify-center rounded-lg bg-muted [&>svg]:size-6',
        className,
      )}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<'h2'>) {
  return (
    <h2 data-slot="empty-title" className={cn('text-lg/7 font-semibold', className)} {...props} />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="empty-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  )
}

export { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle }
