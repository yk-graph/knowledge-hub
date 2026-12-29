import { cn } from 'cn'
import { LoaderCircle } from 'lucide-react'

function Spinner({ className, ...props }: React.ComponentProps<typeof LoaderCircle>) {
  return (
    <LoaderCircle
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn('size-5 animate-spin', className)}
      {...props}
    />
  )
}

export { Spinner }
