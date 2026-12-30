export const contactEmail = () => {
  const email = process.env.CONTACT_EMAIL
  if (!email) throw new Error('Set CONTACT_EMAIL. The service introduction shows it.')
  return email
}
