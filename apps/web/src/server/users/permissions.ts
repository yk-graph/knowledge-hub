import { ForbiddenError } from '../lib/errors'
import type { SignedInUser } from './session'

export function assertSuperAdmin(user: SignedInUser | null): asserts user is SignedInUser {
  if (!user?.isSuperAdmin) throw new ForbiddenError('Only super admins can do this.')
}
