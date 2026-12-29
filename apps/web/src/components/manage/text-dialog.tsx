'use client'

import { useId, useState, useTransition } from 'react'

import { LoadingOverlay } from '@/components/loading-overlay'
import { PageDialog, PageDialogContent, PageDialogFooter } from '@/components/page-dialog'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/toast'

type Result = { ok: true; done: string } | { ok: false; message: string }

type FormProps = {
  label: string
  type?: 'text' | 'email'
  defaultValue?: string
  help?: string
  submitLabel: string
  onSubmit: (value: string) => Promise<Result>
}

function TextForm({
  label,
  type = 'text',
  defaultValue,
  help,
  submitLabel,
  onSubmit,
  onDone,
}: FormProps & { onDone: (done: string) => void }) {
  const id = useId()
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('value'))
    startTransition(async () => {
      const result = await onSubmit(value).catch(() => null)
      if (result?.ok) onDone(result.done)
      else setError(result?.message ?? 'Something went wrong. Reload the page and try again.')
    })
  }

  return (
    <form method="post" onSubmit={submit} noValidate className="flex flex-col gap-5 sm:gap-6">
      <Field>
        <Label htmlFor={id}>{label}</Label>
        <Input
          id={id}
          name="value"
          type={type}
          defaultValue={defaultValue}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-error ${id}-help`}
        />
        <FieldError id={`${id}-error`}>{error}</FieldError>
        {help && <FieldDescription id={`${id}-help`}>{help}</FieldDescription>}
      </Field>
      <PageDialogFooter pending={pending}>
        <DialogClose disabled={pending} render={<Button variant="outline" />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {submitLabel}
        </Button>
      </PageDialogFooter>
      {pending && <LoadingOverlay />}
    </form>
  )
}

export function TextDialog({
  trigger,
  triggerLabel,
  title,
  description,
  ...form
}: FormProps & {
  trigger: React.ReactElement
  triggerLabel: React.ReactNode
  title: string
  description?: string
}) {
  const [open, setOpen] = useState(false)

  return (
    <PageDialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerLabel}</DialogTrigger>
      <PageDialogContent title={title} description={description}>
        <TextForm
          {...form}
          onDone={(done) => {
            setOpen(false)
            toast.add({ title: done })
          }}
        />
      </PageDialogContent>
    </PageDialog>
  )
}
