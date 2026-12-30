import type { ContactTopic } from '@/validation/contact'

type TopicTexts = {
  label: string
  placeholder: string
  thanks: { title: string; description: string }
}

export const contactTopics: Record<ContactTopic, TopicTexts> = {
  start: {
    label: 'Start using KnowledgeHub',
    placeholder: 'Your company, the stores you want to start with, and how many people work there.',
    thanks: {
      title: 'Good to have you.',
      description:
        'Your message is sent. We will email you to agree on the details, and then send your invitation.',
    },
  },
  question: {
    label: 'Question about the service',
    placeholder: 'Your company or store, and what you want to know.',
    thanks: {
      title: 'Thank you for your question.',
      description: 'Your message is sent. We will answer it by email.',
    },
  },
  problem: {
    label: 'Trouble with the app or login',
    placeholder:
      'Your company and store, what happened, and the message you see. Never send us your password.',
    thanks: {
      title: 'Thank you for telling us.',
      description: 'Your message is sent. We will look into it, and email you what to do next.',
    },
  },
  other: {
    label: 'Something else',
    placeholder: 'Your company or store, and how we can help.',
    thanks: {
      title: 'Thank you for writing to us.',
      description: 'Your message is sent. We will read it, and answer by email.',
    },
  },
}
