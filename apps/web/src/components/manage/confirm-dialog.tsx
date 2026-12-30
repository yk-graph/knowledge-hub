'use client'

import { useState, useTransition } from 'react'

import { PageDialog, PageDialogContent, PageDialogFooter } from '@/components/shared/page-dialog'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogTrigger } from '@/components/ui/dialog'
import { FieldError } from '@/components/ui/field'
import { toast } from '@/components/ui/toast'
import { unexpectedError } from '@/lib/error-messages'

type Result = { ok: true; done: string } | { ok: false; message: string }

export function ConfirmDialog({
  label,
  triggerLabel,
  title,
  description,
  onConfirm,
}: {
  label: string
  triggerLabel: string
  title: string
  description: string
  onConfirm: () => Promise<Result>
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  const change = (next: boolean) => {
    setError(undefined)
    setOpen(next)
  }

  const confirm = () =>
    startTransition(async () => {
      const result = await onConfirm().catch(() => null)
      if (result?.ok) {
        change(false)
        toast.add({ title: result.done })
      } else setError(result?.message ?? unexpectedError.reload)
    })

  return (
    <PageDialog open={open} onOpenChange={change}>
      <DialogTrigger render={<Button variant="secondary" size="sm" aria-label={triggerLabel} />}>
        {label}
      </DialogTrigger>
      <PageDialogContent title={title} description={description}>
        <FieldError>{error}</FieldError>
        <PageDialogFooter pending={pending}>
          <DialogClose disabled={pending} render={<Button variant="outline" size="lg" />}>
            Cancel
          </DialogClose>
          <Button variant="destructive" size="lg" loading={pending} onClick={confirm}>
            {label}
          </Button>
        </PageDialogFooter>
      </PageDialogContent>
    </PageDialog>
  )
}
