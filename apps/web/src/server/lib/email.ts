export const normalizeEmail = (email: string) => email.trim().toLowerCase()

export const isEmail = (email: string) =>
  email.length <= 254 && /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)
