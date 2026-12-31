import { cn } from 'cn'
import { ChevronLeft, Mail } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { InquiryBadge } from '@/components/admin/inquiry-badge'
import { MarkInquiryButton } from '@/components/admin/mark-inquiry-button'
import { CardSkeleton, Loading, TextSkeleton } from '@/components/shared/skeletons'
import { buttonVariants } from '@/components/ui/button'
import { contactTopics } from '@/lib/contact-topics'
import { formatDateTime } from '@/lib/format-date'
import { requireSuperAdmin } from '@/lib/session'
import { getInquiry } from '@/server/contact/inquiries'

const replySubject = encodeURIComponent('Your message to KnowledgeHub')

async function InquiryDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSuperAdmin()
  const inquiry = await getInquiry(user, (await params).id)
  if (!inquiry) notFound()
  const { id, name, email, topic, message, receivedAt, answered } = inquiry

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3">
          <h1 className="min-w-0 text-2xl font-bold break-words">{name}</h1>
          <InquiryBadge answered={answered} />
        </div>
        <p className="flex flex-col text-sm text-muted-foreground sm:block">
          <span className="break-all">{email}</span>
          <span className="max-sm:hidden"> · </span>
          <span>{formatDateTime(receivedAt)}</span>
        </p>
      </div>
      <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
        <h2 className="text-sm font-medium text-muted-foreground">{contactTopics[topic].label}</h2>
        <p className="break-words whitespace-pre-wrap">{message}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-2">
        <a
          href={`mailto:${email}?subject=${replySubject}`}
          className={buttonVariants({ variant: answered ? 'outline' : 'default', size: 'lg' })}
        >
          <Mail />
          Reply by email
        </a>
        <MarkInquiryButton id={String(id)} answered={answered} />
      </div>
    </>
  )
}

export default function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <Link
        href="/admin/inquiries"
        className={cn(
          buttonVariants({ variant: 'link', size: 'lg' }),
          'self-start has-[>svg]:pl-0',
        )}
      >
        <ChevronLeft />
        Inquiries
      </Link>
      <Suspense
        fallback={
          <>
            <Loading>
              <TextSkeleton />
            </Loading>
            <CardSkeleton />
          </>
        }
      >
        <InquiryDetail params={params} />
      </Suspense>
    </>
  )
}
