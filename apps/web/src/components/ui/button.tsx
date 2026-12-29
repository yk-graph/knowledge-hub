import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

import { Spinner } from '@/components/ui/spinner'

const buttonVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center rounded-md text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-loading:opacity-100 data-loading:[-webkit-text-fill-color:transparent] data-loading:[&>svg]:invisible [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/80 active:bg-primary/80',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/80',
        outline:
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground',
        ghost:
          'hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground',
        destructive:
          'bg-destructive text-primary-foreground hover:bg-destructive/80 active:bg-destructive/80',
        link: 'text-primary underline-offset-4 hover:underline active:underline',
      },
      size: {
        default: "h-12 gap-2 px-4 [&_svg:not([class*='size-'])]:size-5",
        lg: "h-10 gap-2 px-6 after:absolute after:inset-x-0 after:-inset-y-1.25 has-[>svg]:px-4 [&_svg:not([class*='size-'])]:size-4",
        sm: "h-8 gap-1.5 px-2.5 after:absolute after:inset-x-0 after:-inset-y-2 [&_svg:not([class*='size-'])]:size-4",
        icon: "size-12 [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants> & { loading?: boolean }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      data-loading={loading ? '' : undefined}
      {...props}
    >
      {children}
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </span>
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
