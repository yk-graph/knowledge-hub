import { ContactAddress, ContactButton } from '@/components/introduction/contact-link'
import { Photo } from '@/components/introduction/photo'
import { containerClassName } from '@/components/introduction/section'

export function Contact() {
  return (
    <section aria-labelledby="contact" className={`${containerClassName} pb-10 md:pb-16`}>
      <div className="grid gap-6 rounded-xl bg-accent p-5 pb-8 md:grid-cols-[25fr_26fr] md:items-center md:gap-10 md:p-8 md:pr-10">
        <div className="relative aspect-310/220 overflow-hidden rounded-xl md:aspect-400/320">
          <Photo name="contact" sizes="(min-width: 48rem) 400px, 100vw" />
        </div>
        <div className="flex flex-col items-start gap-4">
          <h2 id="contact" className="text-heading-sm font-bold md:text-heading">
            Build it together, starting with one store.
          </h2>
          <p className="text-muted-foreground">Ask us anything, or tell us about your store.</p>
          <ContactButton />
          <ContactAddress className="text-accent-foreground" />
        </div>
      </div>
    </section>
  )
}
