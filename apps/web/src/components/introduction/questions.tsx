import { Section } from '@/components/introduction/section'

const questions = [
  {
    question: 'Do we need to install an app?',
    answer: 'No. It opens in the browser on phones, tablets, and laptops.',
  },
  {
    question: 'Can staff who are not confident in English use it?',
    answer: 'They can ask in Korean, Japanese, or Spanish. The knowledge itself is in English.',
  },
  {
    question: 'What if someone changes something by mistake?',
    answer: 'Every version is kept, so a manager can bring back an earlier one.',
  },
  {
    question: 'Can people outside our store see our knowledge?',
    answer:
      'No. Only people invited to your store can read it. If someone shares the link to a post, its title, short description, and image can be seen by anyone with the link.',
  },
  {
    question: 'Does it replace our WhatsApp group?',
    answer: 'No. Keep chatting there, and keep what matters here.',
  },
]

export function Questions() {
  return (
    <Section id="questions" title="Good to know." className="pt-4 md:pt-6">
      <dl className="mx-auto -mt-1 w-full max-w-180 md:-mt-2">
        {questions.map(({ question, answer }) => (
          <div key={question} className="flex flex-col gap-2 border-b py-5">
            <dt className="font-semibold">{question}</dt>
            <dd className="text-muted-foreground">{answer}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
