import { BookOpen, Pin } from 'lucide-react'

import { appScreens, PhonePicture } from '@/components/introduction/phone-picture'
import { CheckList, Section } from '@/components/introduction/section'

const abilities = [
  {
    screen: appScreens.post,
    icon: Pin,
    label: 'Posts',
    title: 'Share news that reaches the whole store.',
    description: 'Write a post, and your staff see it first when they open the app.',
    points: [
      'Pin what matters to the first page',
      'See who has checked it',
      'Add photos, videos, and links to knowledge',
    ],
  },
  {
    screen: appScreens.knowledge,
    icon: BookOpen,
    label: 'Knowledge',
    title: 'Build pages that stay up to date.',
    description: 'Put how you do things on a page. Anyone on the team can improve it.',
    points: [
      'Speak, take photos, or type to make a page',
      'Everyone sees the current version',
      'Ask a question to find the right page',
    ],
  },
]

export function Abilities() {
  return (
    <Section
      id="abilities"
      title="What you can do with it."
      description="Tell everyone what is new, and build your know-how together."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {abilities.map(({ screen, icon: Icon, label, title, description, points }) => (
          <div key={label} className="overflow-hidden rounded-xl border bg-background">
            <div className="h-80 overflow-hidden bg-accent pt-7 md:h-95 md:pt-9">
              <PhonePicture screen={screen} className="mx-auto h-auto w-55 md:w-65" />
            </div>
            <div className="flex flex-col gap-3.5 px-5 py-6 md:p-8">
              <p className="flex items-center gap-2 text-sm font-medium text-accent-foreground">
                <Icon className="size-5 text-primary" />
                {label}
              </p>
              <h3 className="text-2xl font-bold">{title}</h3>
              <p className="text-muted-foreground">{description}</p>
              <CheckList points={points} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}
