import { authClient } from '@/lib/auth-client'
import { unexpectedError } from '@/lib/error-messages'

const messageFor = (status: number) => {
  if (status === 429) return 'Too many attempts. Wait a moment and try again.'
  if (status === 400 || status === 401) return 'The email or password is wrong.'
  return unexpectedError.tryAgain
}

export const signIn = async (email: string, password: string): Promise<string | null> => {
  const result = await authClient.signIn
    .email({ email, password })
    .catch(() => ({ error: { status: 0 } }))
  return result.error ? messageFor(result.error.status) : null
}
