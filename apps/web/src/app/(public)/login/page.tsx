import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

import { AuthPage } from '@/components/auth/auth-page'
import { LoginForm } from '@/components/auth/login-form'
import { currentUser } from '@/lib/session'

export const metadata: Metadata = {
  title: 'Log in | KnowledgeHub',
  robots: { index: false },
}

async function SignedInRedirect() {
  if (await currentUser()) redirect('/home')
  return null
}

export default function LoginPage() {
  return (
    <AuthPage title="Log in">
      <Suspense>
        <SignedInRedirect />
      </Suspense>
      <LoginForm />
    </AuthPage>
  )
}
