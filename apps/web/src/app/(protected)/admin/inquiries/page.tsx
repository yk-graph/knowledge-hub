import { ChevronRight, Mail } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

import { InquiryBadge } from '@/components/admin/inquiry-badge'
import { TableSkeleton } from '@/components/shared/skeletons'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { contactTopics } from '@/lib/contact-topics'
import { formatShortDate } from '@/lib/format-date'
import { requireSuperAdmin } from '@/lib/session'
import { listInquiries, type Inquiry } from '@/server/contact/inquiries'

const columns =
  'lg:grid lg:grid-cols-[8.75rem_12rem_minmax(0,1fr)_3.75rem_4.75rem_1.25rem] lg:gap-x-4 lg:px-4'

function InquiryRow({ inquiry }: { inquiry: Inquiry }) {
  const { id, name, topic, message, receivedAt, answered } = inquiry
  const { label } = contactTopics[topic]
  return (
    <li>
      <Link
        href={`/admin/inquiries/${id}`}
        className={`${columns} flex items-center gap-3 p-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset max-lg:rounded-md lg:min-h-16 lg:border-b lg:py-2`}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-semibold max-lg:break-words lg:truncate">{name}</span>
          <span className="text-sm text-muted-foreground lg:hidden">
            {label} · {answered ? 'Answered' : 'New'}
          </span>
        </div>
        <span className="truncate text-sm max-lg:hidden">{label}</span>
        <span className="truncate text-sm text-muted-foreground max-lg:hidden">{message}</span>
        <span className="text-sm max-lg:hidden">{formatShortDate(receivedAt)}</span>
        <span className="max-lg:hidden">
          <InquiryBadge answered={answered} />
        </span>
        <ChevronRight className="size-5 shrink-0 max-lg:text-muted-foreground" />
      </Link>
    </li>
  )
}

async function Inquiries() {
  const inquiries = await listInquiries(await requireSuperAdmin())

  if (inquiries.length === 0)
    return (
      <div className="flex flex-1 items-center justify-center">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              <Mail />
            </EmptyMedia>
            <EmptyTitle>No inquiries yet</EmptyTitle>
            <EmptyDescription>Messages from the contact form appear here.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )

  return (
    <div>
      <div className={`${columns} hidden border-b pb-2 text-sm font-medium text-muted-foreground`}>
        <span>From</span>
        <span>Topic</span>
        <span>Message</span>
        <span>Received</span>
        <span>Status</span>
      </div>
      <ul>
        {inquiries.map((inquiry) => (
          <InquiryRow key={inquiry.id} inquiry={inquiry} />
        ))}
      </ul>
    </div>
  )
}

export default function InquiriesPage() {
  return (
    <>
      <h1 className="flex min-h-10 items-center text-2xl font-bold">Inquiries</h1>
      <Suspense fallback={<TableSkeleton />}>
        <Inquiries />
      </Suspense>
    </>
  )
}
