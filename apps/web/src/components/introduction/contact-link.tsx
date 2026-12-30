import { cn } from 'cn'

import { buttonVariants } from '@/components/ui/button'
import { contactEmail } from '@/lib/contact-email'

export function ContactButton() {
  return (
    <a
      href={`mailto:${contactEmail()}`}
      className={cn(buttonVariants({ size: 'lg' }), 'max-md:h-12 max-md:px-4')}
    >
      Contact us
    </a>
  )
}

export function ContactAddress({ className }: { className?: string }) {
  const email = contactEmail()
  return (
    <a
      href={`mailto:${email}`}
      className={cn(
        'relative w-fit rounded-sm text-sm font-medium break-all underline-offset-4 outline-none after:absolute after:inset-x-0 after:-inset-y-3.5 hover:underline focus-visible:ring-3 focus-visible:ring-ring',
        className,
      )}
    >
      {email}
    </a>
  )
}
