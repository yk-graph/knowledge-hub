'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'

import { Photo, type PhotoName } from '@/components/introduction/photo'

export function PhotoTab({
  value,
  photo,
  title,
  label,
}: {
  value: string
  photo: PhotoName
  title: string
  label: string
}) {
  return (
    <TabsPrimitive.Tab
      value={value}
      className="group relative aspect-video flex-1 cursor-pointer overflow-hidden rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 lg:w-95 lg:flex-none"
    >
      <Photo name={photo} sizes="(min-width: 48rem) 380px, 50vw" />
      <span className="absolute inset-0 rounded-xl border-4 border-transparent bg-foreground/60 transition-colors group-hover:bg-foreground/50 group-data-active:border-primary group-data-active:bg-foreground/40" />
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-1 text-center text-background">
        <span className="font-semibold md:text-2xl md:font-bold">{title}</span>
        <span className="text-sm font-medium">{label}</span>
      </span>
    </TabsPrimitive.Tab>
  )
}
