'use client'

import { Plus } from 'lucide-react'
import { useTransition } from 'react'

import { inviteMemberAction, removeMemberAction, resendInvitationAction } from '@/actions/members'
import { LoadingOverlay } from '@/components/loading-overlay'
import { ConfirmDialog } from '@/components/manage/confirm-dialog'
import { TextDialog } from '@/components/manage/text-dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'

type Place = { company: string; store: string }

const inviteTitles = { manager: 'Invite manager', employee: 'Invite staff' }

export function InviteDialog({
  place,
  storeName,
  role,
  primary,
}: {
  place: Place
  storeName: string
  role: 'manager' | 'employee'
  primary: boolean
}) {
  return (
    <TextDialog
      trigger={<Button size="lg" variant={primary ? 'default' : 'outline'} />}
      triggerLabel={
        <>
          <Plus />
          {inviteTitles[role]}
        </>
      }
      title={inviteTitles[role]}
      description={`They get an email with a link to join ${storeName}.`}
      label="Email"
      type="email"
      help="The link works for 7 days."
      submitLabel="Send invite"
      onSubmit={(email) => inviteMemberAction(place, role, email)}
    />
  )
}

export function ResendButton({ place, id, email }: { place: Place; id: string; email: string }) {
  const [pending, startTransition] = useTransition()

  const resend = () =>
    startTransition(async () => {
      const result = await resendInvitationAction(place, id).catch(() => null)
      if (result?.ok) toast.add({ title: result.done })
      else
        toast.add({
          title: result?.message ?? 'Something went wrong. Reload the page and try again.',
        })
    })

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        aria-label={`Resend the invite to ${email}`}
        disabled={pending}
        onClick={resend}
      >
        Resend
      </Button>
      {pending && <LoadingOverlay />}
    </>
  )
}

export function RemoveDialog({
  place,
  storeName,
  id,
  name,
}: {
  place: Place
  storeName: string
  id: string
  name: string
}) {
  return (
    <ConfirmDialog
      label="Remove"
      triggerLabel={`Remove ${name}`}
      title={`Remove ${name}?`}
      description={`They can no longer open ${storeName}. What they wrote stays, and their other stores do not change.`}
      onConfirm={() => removeMemberAction(place, id)}
    />
  )
}
