import { Section } from '@/components/introduction/section'

const steps = [
  {
    title: 'Contact us',
    description: 'Send us a message. We answer your questions and send your invitation.',
  },
  {
    title: 'Add your store',
    description: 'Set your password, name your first store, and invite its manager.',
  },
  {
    title: 'Invite your team',
    description: 'Add the first knowledge, then let everyone build on it.',
  },
]

export function Steps() {
  return (
    <Section id="steps" title="Three steps to start.">
      <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
        {steps.map(({ title, description }, index) => (
          <li key={title} className="flex flex-col gap-3">
            <p className="flex size-11 items-center justify-center rounded-full bg-accent text-xl font-semibold text-primary">
              {index + 1}
            </p>
            <h3 className="text-xl font-semibold">{title}</h3>
            <p className="text-muted-foreground">{description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
