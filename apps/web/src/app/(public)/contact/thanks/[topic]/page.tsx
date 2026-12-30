import { cn } from 'cn'
import { Check } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Footer, TopBar } from '@/components/introduction/page-frame'
import { buttonVariants } from '@/components/ui/button'
import { contactTopics } from '@/lib/contact-topics'
import { CONTACT_TOPICS, contactTopicSchema } from '@/validation/contact'

export const metadata: Metadata = {
  title: 'Message sent | KnowledgeHub',
  robots: { index: false },
}

export const generateStaticParams = () => CONTACT_TOPICS.map((topic) => ({ topic }))

export default async function ThanksPage({ params }: { params: Promise<{ topic: string }> }) {
  const topic = contactTopicSchema.safeParse((await params).topic)
  if (!topic.success) notFound()
  const { title, description } = contactTopics[topic.data].thanks

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-20 text-center md:py-30">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent">
          <Check className="size-7 text-primary" />
        </div>
        <h1 className="text-heading-sm font-bold text-balance md:text-heading">{title}</h1>
        <p className="max-w-110 text-muted-foreground">{description}</p>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: 'outline', size: 'lg' }),
            'max-md:h-12 max-md:px-4',
          )}
        >
          Back to the top page
        </Link>
      </main>
      <Footer />
    </div>
  )
}
