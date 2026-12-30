import { ContactForm } from '@/components/introduction/contact-form'
import { ContactAddress } from '@/components/introduction/contact-link'
import { Photo } from '@/components/introduction/photo'
import { containerClassName } from '@/components/introduction/section'

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className={`${containerClassName} scroll-mt-5 pb-10 md:scroll-mt-8 md:pb-16`}
    >
      <div className="grid gap-6 rounded-xl bg-accent px-5 pt-5 pb-8 md:grid-cols-[48fr_55fr] md:items-start md:gap-10 md:p-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <h2
              id="contact-title"
              className="text-heading-sm font-bold text-balance md:text-heading"
            >
              Build it together, starting with one store.
            </h2>
            <p className="text-muted-foreground">Ask us anything, or tell us about your store.</p>
            <div className="flex flex-col gap-1">
              <p className="text-sm text-muted-foreground">Or write to</p>
              <ContactAddress className="text-accent-foreground" />
            </div>
          </div>
          <div className="relative h-50 overflow-hidden rounded-xl md:h-75">
            <Photo name="contact" sizes="(min-width: 48rem) 400px, 100vw" />
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
