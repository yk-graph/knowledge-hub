import 'server-only'

import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'

import { findCompanyAccess, findStoreAccess } from '@/server/stores/access'
import { getSignedInUser } from '@/server/users/session'

export const currentUser = cache(async () => getSignedInUser(await headers()))

export const requireUser = async () => {
  const user = await currentUser()
  if (!user) redirect('/login')
  return user
}

export const requireSuperAdmin = async () => {
  const user = await requireUser()
  if (!user.isSuperAdmin) notFound()
  return user
}

export const requireCompany = cache(async (companyCode: string) => {
  const user = await requireUser()
  const access = await findCompanyAccess(user, companyCode)
  if (!access) notFound()
  return { user, ...access }
})

export const requireStore = cache(async (companyCode: string, storeCode: string) => {
  const user = await requireUser()
  const access = await findStoreAccess(user, companyCode, storeCode)
  if (!access) notFound()
  return { user, ...access }
})
