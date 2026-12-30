'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cn } from 'cn'

function Tabs(props: TabsPrimitive.Root.Props) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />
}

function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      activateOnFocus
      className={cn('flex w-full md:w-fit md:gap-2', className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative flex h-16 flex-1 flex-col items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border focus-visible:ring-3 focus-visible:ring-ring data-active:text-accent-foreground data-active:after:h-0.5 data-active:after:bg-primary md:h-11 md:flex-none md:flex-row md:gap-2 md:rounded-md md:bg-muted md:px-4.5 md:text-sm md:after:-inset-y-0.5 md:after:h-auto md:after:bg-transparent md:hover:bg-accent md:hover:text-accent-foreground md:data-active:bg-accent md:data-active:after:h-auto md:data-active:after:bg-transparent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 md:[&_svg:not([class*='size-'])]:size-4.5 data-active:[&_svg]:text-primary",
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        'rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring',
        className,
      )}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger }
