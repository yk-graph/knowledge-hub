'use client'

import { useState, useTransition } from 'react'

import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { leaveTo } from '@/lib/leave-to'
import { signIn } from '@/lib/sign-in'

export function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const logIn = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError(null)
    startTransition(async () => {
      const message = await signIn(String(form.get('email')), String(form.get('password')))
      if (message) setError(message)
      else await leaveTo('/home')
    })
  }

  return (
    <form method="post" onSubmit={logIn} className="flex flex-col gap-6">
      {error && (
        <Alert variant="destructive">
          <AlertTitle>{error}</AlertTitle>
        </Alert>
      )}
      <Field>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </Field>
      <Field>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      <div className="flex flex-col gap-2">
        <Button type="submit" loading={pending}>
          Log in
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          New here? Start from the link in your invitation email.
        </p>
      </div>
    </form>
  )
}
