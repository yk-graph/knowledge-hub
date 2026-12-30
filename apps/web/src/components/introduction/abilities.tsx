import { cn } from 'cn'
import { BookOpen, ChevronRight, CircleCheck, Pin } from 'lucide-react'

import { PhotoTab } from '@/components/introduction/photo-tab'
import { Section } from '@/components/introduction/section'
import { Tabs, TabsContent, TabsList } from '@/components/ui/tabs'

function BuriedNews() {
  return (
    <>
      <p className="w-fit rounded-md bg-background px-2.5 py-2 opacity-45">Burner is 400°F now</p>
      <p className="w-fit rounded-md bg-background px-2.5 py-2">Cover my Saturday?</p>
      <p className="w-fit self-end rounded-md bg-added px-2.5 py-2">I can!</p>
    </>
  )
}

function PinnedNews() {
  return (
    <div className="flex flex-col gap-2.5 rounded-lg bg-background p-3">
      <p className="flex gap-2 text-sm font-medium">
        <Pin className="size-4.5 shrink-0 text-primary" />
        Burner is 400°F now
      </p>
      <div className="h-1.5 rounded-full bg-muted">
        <div className="h-full w-5/8 rounded-full bg-primary" />
      </div>
      <p className="text-xs font-medium text-muted-foreground">5 of 8 checked</p>
    </div>
  )
}

function ManyVersions() {
  return ['Grill', 'Grill new', 'Grill new 2'].map((name) => (
    <p key={name} className="flex justify-between rounded-md bg-background px-2.5 py-2">
      {name}
      <span className="font-medium text-muted-foreground">?</span>
    </p>
  ))
}

function OneVersion() {
  return (
    <div className="flex flex-col gap-2.5 rounded-lg bg-background p-3">
      <p className="flex gap-2 text-sm font-medium">
        <BookOpen className="size-4.5 shrink-0 text-primary" />
        How to light the grill
      </p>
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <CircleCheck className="size-4 shrink-0 text-primary" />
        Updated by Maya
      </p>
    </div>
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
    title: 'News that reaches the whole store.',
    description: 'Your staff see it first when they open the app.',
    before: { picture: <BuriedNews />, caption: 'Buried in the group chat' },
    after: { picture: <PinnedNews />, caption: 'Pinned, and you see who read it' },
  },
  {
    photo: 'improve',
    button: {
      label: 'Knowledge',
      title: 'Build know-how',
      description: 'Write down how you do things, and improve it together.',
      shortDescription: 'Write it down, and improve it together.',
    },
    title: 'One page that stays up to date.',
    description: 'Anyone on the team can improve it, and everyone sees the change.',
    before: { picture: <ManyVersions />, caption: 'Which one is right?' },
    after: { picture: <OneVersion />, caption: 'Always the current version' },
  },
] as const

function Side({
  title,
  picture,
  caption,
  className,
}: {
  title: string
  picture: React.ReactNode
  caption: string
  className: string
}) {
  return (
    <div className={cn('flex flex-1 flex-col gap-3 rounded-xl p-4 sm:min-h-62', className)}>
      <h4 className="text-xs font-medium">{title}</h4>
      <div className="flex flex-1 flex-col justify-center gap-2 text-sm text-foreground">
        {picture}
      </div>
      <p className="font-semibold">{caption}</p>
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
              <Side title="Before" {...before} className="bg-border text-muted-foreground" />
              <ChevronRight
                aria-hidden
                className="size-6 shrink-0 rotate-90 self-center text-primary sm:rotate-0"
              />
              <Side
                title="With KnowledgeHub"
                {...after}
                className="bg-accent text-accent-foreground"
              />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  )
}
