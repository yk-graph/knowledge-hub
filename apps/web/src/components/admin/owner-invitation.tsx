'use client'

import { useState, useTransition } from 'react'

import { inviteOwnerAction, resendOwnerInvitationAction } from '@/actions/companies'
import { LoadingOverlay } from '@/components/loading-overlay'
import { PageDialog, PageDialogContent, PageDialogFooter } from '@/components/page-dialog'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/toast'

const FAILED = 'Something went wrong. Reload the page and try again.'

const showSent = (email: string) => toast.add({ title: `Invite sent to ${email}` })

function InviteOwnerForm({ code, onSent }: { code: string; onSent: (email: string) => void }) {
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  const send = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email'))
    startTransition(async () => {
      const result = await inviteOwnerAction(code, email).catch(() => null)
      if (result?.ok) onSent(result.email)
      else setError(result?.message ?? FAILED)
    })
  }

  return (
    <form method="post" onSubmit={send} noValidate className="flex flex-col gap-5 sm:gap-6">
      <Field>
        <Label htmlFor="owner-email">Owner’s email</Label>
        <Input
          id="owner-email"
          name="email"
          type="email"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby="owner-email-error"
        />
        <FieldError id="owner-email-error">{error}</FieldError>
      </Field>
      <PageDialogFooter pending={pending}>
        <DialogClose disabled={pending} render={<Button variant="outline" />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          Send invite
        </Button>
      </PageDialogFooter>
      {pending && <LoadingOverlay />}
    </form>
  )
}

export function InviteOwnerDialog({ code }: { code: string }) {
  const [open, setOpen] = useState(false)

  return (
    <PageDialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="lg" />}>Invite owner</DialogTrigger>
      <PageDialogContent
        title="Invite owner"
        description="We email a link to the owner. They open it, set a password, and add the stores. The link works for 7 days."
      >
        <InviteOwnerForm
          code={code}
          onSent={(email) => {
            setOpen(false)
            showSent(email)
          }}
        />
      </PageDialogContent>
    </PageDialog>
  )
}

export function ResendInviteButton({ code, expired }: { code: string; expired: boolean }) {
  const [pending, startTransition] = useTransition()

  const resend = () =>
    startTransition(async () => {
      const result = await resendOwnerInvitationAction(code).catch(() => null)
      if (result?.ok) showSent(result.email)
      else toast.add({ title: result?.message ?? FAILED })
    })

  return (
    <>
      <Button
        size="lg"
        variant={expired ? 'default' : 'outline'}
        disabled={pending}
        onClick={resend}
      >
        Resend invite
      </Button>
      {pending && <LoadingOverlay />}
    </>
  )
}
