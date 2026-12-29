import type { Metadata } from 'next'
import Link from 'next/link'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { AuthPage, AuthPageSkeleton } from '@/components/auth/auth-page'
import { JoinForm } from '@/components/auth/join-form'
import { Button } from '@/components/ui/button'
import { findInvitation, type OpenInvitation } from '@/server/invitations/accept'

export const metadata: Metadata = {
  title: 'Invitation | KnowledgeHub',
  referrer: 'no-referrer',
  robots: { index: false },
}

const createDescriptions = {
  owner: (place: string) => `You are invited to ${place} as the owner.`,
  manager: (place: string) => `You are invited to ${place} as a manager.`,
  employee: (place: string) => `You are invited to ${place} as staff.`,
}

const joinDescriptions = {
  owner: 'You already have an account. Enter your password to join as the owner.',
  manager: 'You already have an account. Enter your password to join as a manager.',
  employee: 'You already have an account. Enter your password to join as staff.',
}

const textsFor = ({ role, companyName, storeName, hasAccount }: OpenInvitation) => {
  const join = `Join ${storeName ?? companyName}`
  if (hasAccount) return { title: join, description: joinDescriptions[role], submitLabel: join }
  return {
    title: 'Create your account',
    description: createDescriptions[role](
      storeName ? `${storeName} at ${companyName}` : companyName,
    ),
    submitLabel: 'Create account',
  }
}

async function Invitation({ params }: { params: Promise<{ token: string }> }) {
  await connection()
  const { token } = await params
  const invitation = await findInvitation(token)

  if (!invitation)
    return (
      <AuthPage
        title="This link does not work"
        description="It has expired, or a newer invitation was sent. Ask the person who invited you to send it again."
      >
        <Button variant="outline" size="lg" nativeButton={false} render={<Link href="/login" />}>
          Go to log in
        </Button>
      </AuthPage>
    )

  const { title, description, submitLabel } = textsFor(invitation)
  return (
    <AuthPage title={title} description={description}>
      <JoinForm
        token={token}
        email={invitation.email}
        hasAccount={invitation.hasAccount}
        submitLabel={submitLabel}
      />
    </AuthPage>
  )
}

export default function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<AuthPageSkeleton />}>
      <Invitation params={params} />
    </Suspense>
  )
}
