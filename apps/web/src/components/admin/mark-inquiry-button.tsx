'use client'

import { useTransition } from 'react'

import { markInquiryAction } from '@/actions/inquiries'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import { unexpectedError } from '@/lib/error-messages'

export function MarkInquiryButton({ id, answered }: { id: string; answered: boolean }) {
  const [pending, startTransition] = useTransition()

  const mark = () =>
    startTransition(async () => {
      const result = await markInquiryAction(id, !answered).catch(() => null)
      if (!result?.ok) toast.add({ title: result?.message ?? unexpectedError.reload })
    })

  return (
    <Button size="lg" variant="outline" loading={pending} onClick={mark}>
      {answered ? 'Mark as new' : 'Mark as answered'}
    </Button>
  )
}
