import { Building2, Check, Store } from 'lucide-react'

import { Section } from '@/components/introduction/section'

const audiences = [
  {
    icon: Building2,
    label: 'For owners',
    title: 'Start small, and grow at your pace.',
    points: [
      'Start with one store, and add more when you are ready',
      'Each store keeps its own knowledge',
      'Only the people you invite can get in',
    ],
  },
  {
    icon: Store,
    label: 'For store managers',
    title: 'Explain it once, not every shift.',
    points: [
      'Nothing to approve: changes are live right away',
      'See what changed, and bring back an earlier version',
      'See who has checked important news',
    ],
  },
]

export function Audiences() {
  return (
    <Section id="audiences" title="Made for the people who run the store." className="bg-warm">
      <div className="grid gap-6 md:grid-cols-2">
        {audiences.map(({ icon: Icon, label, title, points }) => (
          <div
            key={label}
            className="flex flex-col gap-3.5 rounded-xl border bg-background px-5 py-6 md:p-8"
          >
            <p className="flex items-center gap-2 text-sm font-medium text-accent-foreground">
              <Icon className="size-5 text-primary" />
              {label}
            </p>
            <h3 className="text-2xl font-bold">{title}</h3>
            <ul className="flex flex-col gap-3.5">
              {points.map((point) => (
                <li key={point} className="flex gap-2.5">
                  <Check className="size-5.5 shrink-0 text-primary" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
