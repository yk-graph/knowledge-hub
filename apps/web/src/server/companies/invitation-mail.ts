import type { Mail } from '../lib/mail'

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!,
  )

export const ownerInvitationMail = (input: {
  to: string
  companyName: string
  link: string
  days: number
}): Mail => {
  const intro = `You are invited to KnowledgeHub as the owner of ${input.companyName}.`
  const action = 'Open the link to set your password and add your stores.'
  const expiry = `The link works for ${input.days} days. If you did not expect this email, you can ignore it.`

  return {
    to: input.to,
    subject: `Your invitation to KnowledgeHub for ${input.companyName}`,
    text: [intro, action, input.link, expiry].join('\n\n'),
    html: [
      `<p>${escapeHtml(intro)}</p>`,
      `<p>${action}</p>`,
      `<p><a href="${escapeHtml(input.link)}">Accept the invitation</a></p>`,
      `<p>${expiry}</p>`,
    ].join('\n'),
  }
}
