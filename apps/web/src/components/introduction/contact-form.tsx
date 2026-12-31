'use client'

import { cn } from 'cn'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { sendContactAction, type ContactResult } from '@/actions/contact'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { contactTopics } from '@/lib/contact-topics'
import { CONTACT_TOPICS, type ContactTopic, MESSAGE_LENGTH } from '@/validation/contact'

const topics = CONTACT_TOPICS.map((value) => ({ value, label: contactTopics[value].label }))

const notSent: ContactResult = {
  ok: false,
  message: 'Your message could not be sent. Check your connection and try again.',
}

export function ContactForm() {
  const router = useRouter()
  const [topic, setTopic] = useState<ContactTopic>('start')
  const [length, setLength] = useState(0)
  const [result, setResult] = useState<ContactResult | null>(null)
  const [pending, startTransition] = useTransition()

  const failed = result?.ok === false ? result : null
  const errors = failed?.errors ?? {}

  const send = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    startTransition(async () => {
      const next = await sendContactAction(form).catch(() => notSent)
      setResult(next)
      if (!next.ok) return
      element.reset()
      setTopic('start')
      setLength(0)
      router.push(next.href)
    })
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={send}
      className="flex flex-col gap-5 rounded-lg bg-background px-4 py-5 md:p-7"
    >
      <Field>
        <Label htmlFor="contact-name">Your name</Label>
        <Input
          id="contact-name"
          name="name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby="contact-name-error"
        />
        <FieldError id="contact-name-error">{errors.name}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="contact-email">Email</Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby="contact-email-error"
        />
        <FieldError id="contact-email-error">{errors.email}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="contact-topic">What is it about?</Label>
        <Select
          name="topic"
          items={topics}
          value={topic}
          onValueChange={(value) => value && setTopic(value)}
        >
          <SelectTrigger
            id="contact-topic"
            aria-invalid={Boolean(errors.topic)}
            aria-describedby="contact-topic-error"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {topics.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError id="contact-topic-error">{errors.topic}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          name="message"
          placeholder={contactTopics[topic].placeholder}
          onChange={({ target }) => setLength(target.value.trim().length)}
          className="min-h-32"
          aria-invalid={Boolean(errors.message)}
          aria-describedby="contact-message-error contact-message-count"
        />
        <FieldError id="contact-message-error">{errors.message}</FieldError>
        <p
          id="contact-message-count"
          className={cn(
            'text-right text-sm',
            length > MESSAGE_LENGTH ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {length} / {MESSAGE_LENGTH}
        </p>
      </Field>
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {failed?.message && (
        <Alert variant="destructive">
          <AlertTitle>{failed.message}</AlertTitle>
        </Alert>
      )}
      <Button type="submit" loading={pending}>
        Send
      </Button>
      <p className="text-center text-sm text-muted-foreground">We only use this to answer you.</p>
    </form>
  )
}
