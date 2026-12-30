import Image from 'next/image'

export type AppScreen = {
  name: 'app-posts' | 'app-post' | 'app-knowledge' | 'app-ask' | 'app-create' | 'app-improve'
  alt: string
  width: number
  height: number
}

export const appScreens = {
  posts: {
    name: 'app-posts',
    alt: 'The first page of a store on a phone: five pinned posts, a search field, and the newest posts.',
    width: 720,
    height: 1490,
  },
  post: {
    name: 'app-post',
    alt: 'The post “Right grill burner now lights at 400°F” on a phone. It is pinned, and 5 of 8 people have checked it.',
    width: 708,
    height: 1465,
  },
  knowledge: {
    name: 'app-knowledge',
    alt: 'The knowledge “Kitchen opening” on a phone, with a photo, the steps, and a button to edit them.',
    width: 708,
    height: 1465,
  },
  ask: {
    name: 'app-ask',
    alt: 'The answer to “How do I open the kitchen in the morning?” on a phone: three results, and others that might be related.',
    width: 708,
    height: 1465,
  },
  create: {
    name: 'app-create',
    alt: 'A draft called “Clean the espresso machine” on a phone, with a button to edit each step.',
    width: 708,
    height: 1465,
  },
  improve: {
    name: 'app-improve',
    alt: 'The knowledge “Kitchen opening” on a phone, updated just now, with the message “Saved. Everyone sees this now.”',
    width: 708,
    height: 1465,
  },
} satisfies Record<string, AppScreen>

export function PhonePicture({
  screen,
  eager = false,
  className,
}: {
  screen: AppScreen
  eager?: boolean
  className?: string
}) {
  return (
    <Image
      src={`/images/introduction/${screen.name}.webp`}
      alt={screen.alt}
      width={screen.width}
      height={screen.height}
      sizes="260px"
      loading={eager ? 'eager' : 'lazy'}
      className={className}
    />
  )
}
