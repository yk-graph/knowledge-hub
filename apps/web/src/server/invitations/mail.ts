import type { Mail } from '../lib/mail'
import { LINK_DAYS } from './link'

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!,
  )

const invitationMail = (input: {
  to: string
  link: string
  subject: string
  intro: string
  action: string
}): Mail => {
  const expiry = `The link works for ${LINK_DAYS} days. If you did not expect this email, you can ignore it.`

  return {
    to: input.to,
    subject: input.subject,
    text: [input.intro, input.action, input.link, expiry].join('\n\n'),
    html: [
      `<p>${escapeHtml(input.intro)}</p>`,
      `<p>${escapeHtml(input.action)}</p>`,
      `<p><a href="${escapeHtml(input.link)}">Accept the invitation</a></p>`,
      `<p>${expiry}</p>`,
    ].join('\n'),
  }
}

export const ownerInvitationMail = (input: { to: string; link: string; companyName: string }) =>
  invitationMail({
    ...input,
    subject: `Your invitation to KnowledgeHub for ${input.companyName}`,
    intro: `You are invited to KnowledgeHub as the owner of ${input.companyName}.`,
    action: 'Open the link to set your password and add your stores.',
  })

export const memberInvitationMail = (input: {
  to: string
  link: string
  companyName: string
  storeName: string
  role: 'manager' | 'employee'
}) => {
  const { companyName, storeName } = input
  const texts = {
    manager: {
      intro: `You are invited to KnowledgeHub as a manager of ${storeName} at ${companyName}.`,
      action: 'Open the link to join, add the first knowledge, and invite your staff.',
    },
    employee: {
      intro: `You are invited to KnowledgeHub as staff of ${storeName} at ${companyName}.`,
      action: 'Open the link to join and find the knowledge of your store.',
    },
  }
  return invitationMail({
    ...input,
    ...texts[input.role],
    subject: `Your invitation to KnowledgeHub for ${storeName}`,
  })
}
