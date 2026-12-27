import 'server-only'

import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'

import { getSignedInUser } from '@/server/users/session'

export const currentUser = cache(async () => getSignedInUser(await headers()))

export const requireSuperAdmin = async () => {
  const user = await currentUser()
  if (!user) redirect('/login')
  if (!user.isSuperAdmin) notFound()
  return user
}
