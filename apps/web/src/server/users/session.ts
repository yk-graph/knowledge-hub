import { auth } from '../lib/auth'

export type SignedInUser = {
  id: string
  name: string
  email: string
  isSuperAdmin: boolean
}

export const getSignedInUser = async (headers: Headers): Promise<SignedInUser | null> => {
  const session = await auth.api.getSession({ headers })
  if (!session) return null

  const { id, name, email, isSuperAdmin } = session.user
  return { id, name, email, isSuperAdmin }
}
