import { CircleCheck, type LucideIcon, Mic, Pin, Search, SquarePen } from 'lucide-react'

import { type AppScreen, appScreens, PhonePicture } from '@/components/introduction/phone-picture'
import { Photo, type PhotoName } from '@/components/introduction/photo'
import { Section } from '@/components/introduction/section'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const features: {
  photo: PhotoName
  screen: AppScreen
  icon: LucideIcon
  label: string
  shortLabel?: string
  title: string
  description: string
  points: string[]
}[] = [
  {
    photo: 'ask',
    screen: appScreens.ask,
    icon: Search,
    label: 'Ask',
    title: 'Ask the way you talk.',
    description: 'Type or speak a question, and see the knowledge that fits.',
    points: [
      'Ask in English, Korean, Japanese, or Spanish',
      'Always the current version',
      'Or browse by category',
    ],
  },
  {
    photo: 'create',
    screen: appScreens.create,
    icon: Mic,
    label: 'Create',
    title: 'Say it, snap it, or type it.',
    description: 'AI turns it into clear steps. You check them before they go live.',
    points: [
      'Speak for up to a minute',
      'Take photos of paper notes',
      'Add short videos to each step',
    ],
  },
  {
    photo: 'improve',
    screen: appScreens.improve,
    icon: SquarePen,
    label: 'Improve together',
    shortLabel: 'Improve',
    title: 'Everyone keeps it right.',
    description: 'Anyone can fix one step, and the whole team sees it right away.',
    points: [
      'One current version, never two',
      'See who updated it, and when',
      'Managers can bring back an earlier version',
    ],
  },
  {
    photo: 'posts',
    screen: appScreens.posts,
    icon: Pin,
    label: 'Posts',
    title: 'News that does not get lost.',
    description: 'Share what changed today, and catch up after days off.',
    points: [
      'Managers pin what matters to the first page',
      'Managers see who has checked it',
      'Send the link in WhatsApp',
    ],
  },
]

export function Features() {
  return (
    <Section
      id="features"
      title="One place for how your store works."
      description="Find it, write it down, and keep it right."
    >
      <Tabs defaultValue="ask" className="flex flex-col items-center gap-6 md:-mt-4 md:gap-8">
        <TabsList aria-labelledby="features">
          {features.map(({ photo, icon: Icon, label, shortLabel }) => (
            <TabsTrigger key={photo} value={photo}>
              <Icon />
              {shortLabel ? (
                <>
                  <span className="md:hidden">{shortLabel}</span>
                  <span className="max-md:hidden">{label}</span>
                </>
              ) : (
                label
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {features.map(({ photo, screen, title, description, points }) => (
          <TabsContent key={photo} value={photo} keepMounted className="w-full">
            <div className="grid gap-6 md:grid-cols-[13fr_9fr] md:items-center md:gap-12">
              <div className="relative mx-auto aspect-350/460 w-full max-w-sm overflow-hidden rounded-xl md:aspect-square md:max-w-none">
                <Photo name={photo} sizes="(min-width: 48rem) 520px, 100vw" />
                <PhonePicture
                  screen={screen}
                  className="absolute top-[3.7%] left-1/2 h-auto w-[58.9%] -translate-x-1/2 md:top-[3.1%] md:w-[45.4%]"
                />
              </div>
              <div className="flex flex-col gap-4">
                <h3 className="text-2xl font-bold md:text-heading-sm">{title}</h3>
                <p className="text-muted-foreground">{description}</p>
                <ul className="flex flex-col gap-3 pt-2">
                  {points.map((point) => (
                    <li key={point} className="flex gap-2.5">
                      <CircleCheck className="size-5.5 shrink-0 text-primary" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  )
}
