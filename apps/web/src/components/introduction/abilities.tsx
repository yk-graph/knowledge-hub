import { cn } from 'cn'
import { BookOpen, ChevronRight, CircleCheck, Pin, Search, X } from 'lucide-react'

import { PhotoTab } from '@/components/introduction/photo-tab'
import { Section } from '@/components/introduction/section'
import { Tabs, TabsContent, TabsList } from '@/components/ui/tabs'

function Message({ from, faded, text }: { from?: string; faded?: boolean; text: string }) {
  return (
    <div
      className={cn(
        'flex w-fit max-w-72 flex-col gap-0.5 rounded-md px-2.5 py-2',
        from ? 'bg-background' : 'self-end bg-added',
        faded && 'opacity-45',
      )}
    >
      {from && <p className="text-xs font-medium text-accent-foreground">{from}</p>}
      <p>{text}</p>
    </div>
  )
}

function BuriedNews() {
  return (
    <>
      <Message
        from="Maya"
        text="From tomorrow, 10% off from open to 10 AM! Keep it in mind, everyone."
        faded
      />
      <Message from="Sofia" text="Cover my Saturday?" />
      <Message text="I can!" />
    </>
  )
}

function PinnedNews() {
  return (
    <div className="flex flex-col gap-2.5 rounded-lg bg-background p-3">
      <p className="flex gap-2 font-medium">
        <Pin className="size-4.5 shrink-0 text-primary" />
        10% off until 10 AM
      </p>
      <p>From tomorrow, from open to 10 AM.</p>
      <div className="h-1.5 rounded-full bg-muted">
        <div className="h-full w-5/8 rounded-full bg-primary" />
      </div>
      <p className="text-xs font-medium text-muted-foreground">5 of 8 checked</p>
    </div>
  )
}

function DifferentAnswers() {
  return (
    <>
      <Message text="How do I light the grill?" />
      <Message from="Leo" text="From left to right." />
      <Message from="Ben" text="No, the right one first." />
    </>
  )
}

function CurrentAnswer() {
  return (
    <>
      <p className="flex items-center gap-2 rounded-md bg-background p-2.5">
        <Search className="size-4.5 shrink-0 text-muted-foreground" />
        How do I light the grill?
      </p>
      <div className="flex flex-col gap-2 rounded-lg bg-background p-3">
        <p className="flex gap-2 font-medium">
          <BookOpen className="size-4.5 shrink-0 text-primary" />
          How to light the grill
        </p>
        <p>Light the burners from left to right.</p>
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <CircleCheck className="size-4 shrink-0 text-primary" />
          Updated by Maya
        </p>
      </div>
    </>
  )
}

const abilities = [
  {
    photo: 'posts',
    button: {
      label: 'Posts',
      title: 'Share news',
      description: 'Tell everyone what changed today, and see who has read it.',
      shortDescription: 'Tell everyone what changed today.',
    },
    title: 'News that does not get buried.',
    description: 'It stays where your staff see it first, and you see who has checked it.',
    before: {
      picture: <BuriedNews />,
      caption: 'Buried, and nobody knows who read it',
      points: ['Say it again every shift', 'Scroll back for days after time off'],
    },
    after: {
      picture: <PinnedNews />,
      caption: 'On top, and you see who read it',
      points: ['Remind only the 3 who have not checked', 'See at a glance what you missed'],
    },
  },
  {
    photo: 'improve',
    button: {
      label: 'Knowledge',
      title: 'Build know-how',
      description: 'Write down how your store works, and improve it together.',
      shortDescription: 'Write down how your store works.',
    },
    title: 'Know-how that stays with your store.',
    description: 'Anyone on the team can improve a page, so it stays up to date.',
    before: {
      picture: <DifferentAnswers />,
      caption: 'Ask around, and get different answers',
      points: [
        'Nobody is sure which version is the latest',
        'When someone leaves, the know-how is gone',
      ],
    },
    after: {
      picture: <CurrentAnswer />,
      caption: 'Ask the app, and get the current way',
      points: ['One page, always the current version', 'It stays, even when someone leaves'],
    },
  },
] as const

function Side({
  title,
  picture,
  caption,
  points,
  solved = false,
}: {
  title: string
  picture: React.ReactNode
  caption: string
  points: readonly string[]
  solved?: boolean
}) {
  const Icon = solved ? CircleCheck : X
  return (
    <div
      className={cn(
        'flex flex-1 flex-col gap-3.5 rounded-xl p-4 md:gap-4 md:p-6',
        solved ? 'bg-accent text-accent-foreground' : 'bg-border text-muted-foreground',
      )}
    >
      <h4 className="text-sm font-medium">{title}</h4>
      <div className="flex flex-col justify-center gap-2 text-sm text-foreground sm:min-h-48">
        {picture}
      </div>
      <p className="font-semibold md:text-lg">{caption}</p>
      <ul className="flex flex-col gap-2 text-sm">
        {points.map((point) => (
          <li key={point} className={cn('flex gap-2', solved && 'text-foreground')}>
            <Icon className={cn('size-5 shrink-0', solved && 'text-primary')} />
            {point}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Abilities() {
  return (
    <Section
      id="abilities"
      title="What you can do with it."
      description="Tell everyone what is new, and build your know-how together."
    >
      <Tabs defaultValue="posts" className="flex flex-col gap-6 md:gap-8 lg:gap-10">
        <TabsList aria-labelledby="abilities" className="shrink-0 gap-3 md:w-full md:gap-4">
          {abilities.map(({ photo, button }) => (
            <PhotoTab key={photo} value={photo} photo={photo} {...button} />
          ))}
        </TabsList>
        {abilities.map(({ photo, title, description, before, after }) => (
          <TabsContent
            key={photo}
            value={photo}
            keepMounted
            className="flex flex-col gap-5 md:gap-6"
          >
            <div className="flex flex-col gap-2 md:text-center">
              <h3 className="text-2xl font-bold">{title}</h3>
              <p className="text-muted-foreground">{description}</p>
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row">
              <Side title="Sound familiar?" {...before} />
              <ChevronRight
                aria-hidden
                className="size-6 shrink-0 rotate-90 self-center text-primary sm:rotate-0"
              />
              <Side title="With KnowledgeHub" {...after} solved />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  )
}
