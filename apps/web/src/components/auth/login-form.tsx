'use client'

import { useState } from 'react'

import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'

const messageFor = (status: number) => {
  if (status === 429) return 'Too many attempts. Wait a moment and try again.'
  if (status === 400 || status === 401) return 'The email or password is wrong.'
  return 'Something went wrong. Try again.'
}

export function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const logIn = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)

    const result = await authClient.signIn
      .email({ email: String(form.get('email')), password: String(form.get('password')) })
      .catch(() => ({ error: { status: 0 } }))

    if (result.error) {
      setError(messageFor(result.error.status))
      setPending(false)
      return
    }
    // A full load, because the router keeps pages from before the session changed.
    window.location.replace('/admin/companies')
  }

  return (
    // Without "post", a form sent before the page is ready would put the password in the URL.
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
      <Button type="submit" disabled={pending}>
        Log in
      </Button>
    </form>
  )
}
