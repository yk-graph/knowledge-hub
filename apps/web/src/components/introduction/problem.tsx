import { cn } from 'cn'
import { CircleCheck, Search, X } from 'lucide-react'

import { Section } from '@/components/introduction/section'

const messages = [
  { from: 'Maya', text: 'From today, light the right grill burner last.', time: 'Mon 9:12 AM' },
  { from: 'Sofia', text: 'Can anyone cover my Saturday shift?', time: 'Mon 9:40 AM' },
  { from: null, text: 'I can!', time: 'Mon 9:41 AM' },
  { from: 'Leo', text: 'We are out of oat milk again.', time: 'Tue 2:05 PM' },
  { from: 'Ben', text: 'How do I light the grill again?', time: 'Thu 6:32 AM' },
  { from: 'Leo', text: 'Scroll up. It is there somewhere.', time: 'Thu 6:50 AM' },
]

function GroupChat() {
  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-border p-5 pb-6">
      <h3 className="text-sm font-medium text-muted-foreground">Today: the group chat</h3>
      <ul className="flex flex-col gap-2.5">
        {messages.map(({ from, text, time }) => (
          <li
            key={time}
            className={cn(
              'flex w-fit flex-col gap-0.5 rounded-lg px-3 py-2',
              from ? 'bg-background' : 'self-end bg-added',
            )}
          >
            {from && <p className="text-xs font-medium text-accent-foreground">{from}</p>}
            <p className="text-sm">{text}</p>
            <p className="text-2xs font-medium text-muted-foreground">{time}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function InKnowledgeHub() {
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-accent p-5 pb-6">
      <h3 className="text-sm font-medium text-accent-foreground">With KnowledgeHub</h3>
      <p className="flex items-center gap-2.5 rounded-md border bg-background px-4 py-3.5">
        <Search className="size-5 shrink-0 text-muted-foreground" />
        How do I light the grill?
      </p>
      <div className="flex flex-col gap-2.5 rounded-lg bg-background p-5">
        <p className="text-xl font-semibold">How to light the grill</p>
        <p>Light the burners one at a time, from left to right. Light the right burner last.</p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CircleCheck className="size-4.5 shrink-0 text-primary" />
          Current version, updated by Maya on Monday
        </p>
      </div>
      <div className="flex flex-col gap-2.5 rounded-lg bg-background p-5">
        <p className="text-sm text-muted-foreground">Might be related</p>
        <p className="font-semibold">Kitchen opening (6:30–7:00)</p>
        <p className="font-semibold">How to clean the grill</p>
      </div>
      <p className="font-semibold text-accent-foreground">
        One question, one current answer. No scrolling.
      </p>
    </div>
  )
}

const changes = [
  {
    before: 'Important news gets buried under daily messages.',
    after: 'Important news stays pinned on the first page.',
  },
  {
    before: 'Nobody is sure which version is the latest.',
    after: 'One page for each topic, and always the current version.',
  },
  {
    before: 'After a few days off, catching up takes forever.',
    after: 'See at a glance what you have not checked yet.',
  },
  {
    before: 'Managers explain the same thing every shift.',
    after: 'Staff ask the app, and find the answer in seconds.',
  },
]

function Changes() {
  return (
    <ul className="flex flex-col gap-5 md:gap-4">
      {changes.map(({ before, after }) => (
        <li
          key={before}
          className="grid overflow-hidden rounded-lg md:grid-cols-2 md:gap-6 md:overflow-visible"
        >
          <p className="flex gap-2.5 bg-border px-5 py-4 text-muted-foreground md:rounded-lg">
            <X className="size-5.5 shrink-0" />
            <span className="sr-only">Before:</span>
            {before}
          </p>
          <p className="flex gap-2.5 bg-accent px-5 py-4 font-semibold md:rounded-lg">
            <CircleCheck className="size-5.5 shrink-0 text-primary" />
            <span className="sr-only">With KnowledgeHub:</span>
            {after}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function Problem() {
  return (
    <Section
      id="problem"
      title="Sound familiar?"
      description="This is how it was, and how it is with KnowledgeHub."
      className="bg-warm"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <GroupChat />
        <InKnowledgeHub />
      </div>
      <Changes />
    </Section>
  )
}
