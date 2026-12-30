import { cn } from 'cn'
import { Check } from 'lucide-react'

export const containerClassName = 'mx-auto w-full max-w-256 px-5 md:px-12'

export function Section({
  id,
  title,
  description,
  className,
  children,
}: {
  id: string
  title: string
  description?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className={cn('py-10 md:py-16', className)}>
      <div className={`${containerClassName} flex flex-col gap-7 md:gap-12`}>
        <div className="flex flex-col gap-3 text-center">
          <h2 id={id} className="text-heading-sm font-bold text-balance md:text-heading">
            {title}
          </h2>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}

export function CheckList({ points }: { points: string[] }) {
  return (
    <ul className="flex flex-col gap-3.5">
      {points.map((point) => (
        <li key={point} className="flex gap-2.5">
          <Check className="size-5.5 shrink-0 text-primary" />
          {point}
        </li>
      ))}
    </ul>
  )
}
