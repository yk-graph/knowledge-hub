'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'

import { Photo, type PhotoName } from '@/components/introduction/photo'

export function PhotoTab({
  value,
  photo,
  label,
  title,
  description,
  shortDescription,
}: {
  value: string
  photo: PhotoName
  label: string
  title: string
  description: string
  shortDescription: string
}) {
  return (
    <TabsPrimitive.Tab
      value={value}
      className="group relative flex min-w-0 flex-1 items-center justify-center cursor-pointer overflow-hidden rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Photo name={photo} sizes="(min-width: 48rem) 460px, 50vw" />
      <span className="absolute inset-0 rounded-xl border-4 border-transparent bg-foreground/65 transition-colors group-hover:bg-foreground/55 group-data-active:border-primary group-data-active:bg-foreground/50" />
      <span className="relative flex flex-col items-center px-2 py-5 text-center text-background md:gap-2 md:px-6 md:py-12">
        <span className="text-sm font-medium max-md:hidden">{label}</span>
        <span className="text-lg font-bold max-md:leading-6 md:text-2xl">{title}</span>
        <span className="text-2xs font-medium text-balance md:hidden">{shortDescription}</span>
        <span className="max-w-80 text-balance max-md:hidden">{description}</span>
      </span>
    </TabsPrimitive.Tab>
  )
}
