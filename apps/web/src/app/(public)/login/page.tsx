import type { Metadata } from 'next'

import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = { title: 'Log in | KnowledgeHub' }

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-100 flex-col justify-center gap-6 p-6">
      <div className="flex flex-col gap-1">
        <p className="text-lg/7 font-semibold text-primary">KnowledgeHub</p>
        <h1 className="text-2xl font-bold">Log in</h1>
      </div>
      <LoginForm />
    </main>
  )
}
