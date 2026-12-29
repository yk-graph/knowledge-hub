'use client'

import { useState, useTransition } from 'react'

import { acceptInvitationAction, createAccountAction, type JoinResult } from '@/actions/invitations'
import { LoadingOverlay } from '@/components/loading-overlay'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { leaveTo } from '@/lib/leave-to'
import { signIn } from '@/lib/sign-in'

const failed: JoinResult = { ok: false, message: 'Something went wrong. Try again.' }

const createAccount = async (token: string, email: string, name: string, password: string) => {
  const result = await createAccountAction(token, name, password).catch(() => failed)
  if (!result.ok) return result
  return { ok: true as const, href: (await signIn(email, password)) ? '/login' : result.href }
}

const joinWithPassword = async (
  token: string,
  email: string,
  password: string,
): Promise<JoinResult> => {
  const message = await signIn(email, password)
  if (message) return { ok: false, message }
  return acceptInvitationAction(token).catch(() => failed)
}

export function JoinForm({
  token,
  email,
  hasAccount,
  submitLabel,
}: {
  token: string
  email: string
  hasAccount: boolean
  submitLabel: string
}) {
  const [result, setResult] = useState<Extract<JoinResult, { ok: false }>>()
  const [pending, startTransition] = useTransition()

  const join = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    startTransition(async () => {
      const next = hasAccount
        ? await joinWithPassword(token, email, password)
        : await createAccount(token, email, String(form.get('name')), password)
      if (next.ok) await leaveTo(next.href)
      else setResult(next)
    })
  }

  return (
    <form method="post" onSubmit={join} noValidate className="flex flex-col gap-6">
      {result?.message && (
        <Alert variant="destructive">
          <AlertTitle>{result.message}</AlertTitle>
        </Alert>
      )}
      <Field>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          readOnly
          autoComplete="username"
          className="bg-muted"
        />
      </Field>
      {!hasAccount && (
        <Field>
          <Label htmlFor="name">Your name</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            aria-invalid={Boolean(result?.errors?.name)}
            aria-describedby="name-error"
          />
          <FieldError id="name-error">{result?.errors?.name}</FieldError>
        </Field>
      )}
      <Field>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={hasAccount ? 'current-password' : 'new-password'}
          aria-invalid={Boolean(result?.errors?.password)}
          aria-describedby="password-help password-error"
        />
        <FieldError id="password-error">{result?.errors?.password}</FieldError>
        {!hasAccount && !result?.errors?.password && (
          <FieldDescription id="password-help">At least 8 characters.</FieldDescription>
        )}
      </Field>
      <Button type="submit" disabled={pending}>
        {submitLabel}
      </Button>
      {pending && <LoadingOverlay />}
    </form>
  )
}
