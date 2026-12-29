'use client'

import { useState, useTransition } from 'react'

import { LoadingOverlay } from '@/components/loading-overlay'
import { PageDialog, PageDialogContent, PageDialogFooter } from '@/components/page-dialog'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogTrigger } from '@/components/ui/dialog'
import { FieldError } from '@/components/ui/field'
import { toast } from '@/components/ui/toast'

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
      } else setError(result?.message ?? 'Something went wrong. Reload the page and try again.')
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
          <Button variant="destructive" size="lg" disabled={pending} onClick={confirm}>
            {label}
          </Button>
        </PageDialogFooter>
        {pending && <LoadingOverlay />}
      </PageDialogContent>
    </PageDialog>
  )
}
