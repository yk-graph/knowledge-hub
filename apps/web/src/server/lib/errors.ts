export class ForbiddenError extends Error {
  override name = 'ForbiddenError'
}

export const isUniqueViolation = (error: unknown, constraint: string) =>
  error instanceof Error &&
  'sqlState' in error &&
  error.sqlState === '23505' &&
  'constraint' in error &&
  error.constraint === constraint
