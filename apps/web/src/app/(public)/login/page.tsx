import type { Metadata } from 'next'

import { AuthPage } from '@/components/auth/auth-page'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Log in | KnowledgeHub',
  robots: { index: false },
}

export default function LoginPage() {
  return (
    <AuthPage title="Log in">
      <LoginForm />
    </AuthPage>
  )
}
