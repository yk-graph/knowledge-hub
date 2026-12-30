import { ContactButton } from '@/components/introduction/contact-link'
import { appScreens, PhonePicture } from '@/components/introduction/phone-picture'
import { Photo } from '@/components/introduction/photo'
import { containerClassName } from '@/components/introduction/section'

export function Top() {
  return (
    <section id="top" className="bg-warm pt-8 pb-10 md:pt-16 md:pb-18">
      <div className={`${containerClassName} flex flex-col items-center gap-8 md:gap-12`}>
        <div className="flex flex-col items-center gap-4 text-center md:gap-5">
          <h1 className="max-w-190 text-display-sm font-bold text-balance md:text-display md:text-wrap">
            The know-how of your store, built by everyone.
          </h1>
          <p className="max-w-120 text-muted-foreground">
            Your team finds the current way to do things in seconds, and keeps it up to date
            together.
          </p>
          <ContactButton />
        </div>
        <div className="relative aspect-350/460 w-full max-w-sm overflow-hidden rounded-xl md:aspect-928/540 md:max-w-none">
          <Photo name="hero" sizes="(min-width: 64rem) 928px, 100vw" eager />
          <PhonePicture
            screen={appScreens.posts}
            eager
            className="absolute top-[43.5%] left-[16.9%] h-auto w-[66.3%] md:top-[4%] md:left-[68.1%] md:w-[25.9%]"
          />
        </div>
      </div>
    </section>
  )
}
