import type { Metadata } from 'next'

import { Abilities } from '@/components/introduction/abilities'
import { Audiences } from '@/components/introduction/audiences'
import { Contact } from '@/components/introduction/contact'
import { Features } from '@/components/introduction/features'
import { Footer, TopBar } from '@/components/introduction/page-frame'
import { Problem } from '@/components/introduction/problem'
import { Questions } from '@/components/introduction/questions'
import { ScrollUpButton } from '@/components/introduction/scroll-up-button'
import { Steps } from '@/components/introduction/steps'
import { Top } from '@/components/introduction/top'

const title = 'KnowledgeHub: the know-how of your store, built by everyone'
const description = 'Your team finds the current way to do things, and keeps it up to date.'

export const generateMetadata = (): Metadata => ({
  metadataBase: new URL(process.env.APP_URL!),
  title,
  description,
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'KnowledgeHub',
    title,
    description,
    images: [
      {
        url: '/images/introduction/link-preview.jpg',
        width: 1200,
        height: 630,
        alt: 'KnowledgeHub: the know-how of your store, built by everyone.',
      },
    ],
  },
})

export default function IntroductionPage() {
  return (
    <>
      <TopBar />
      <main>
        <Top />
        <Abilities />
        <Problem />
        <Features />
        <Audiences />
        <Steps />
        <Questions />
        <Contact />
        <ScrollUpButton below="top" />
      </main>
      <Footer />
    </>
  )
}
