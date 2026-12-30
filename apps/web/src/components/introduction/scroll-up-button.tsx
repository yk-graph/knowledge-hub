'use client'

import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'

export function ScrollUpButton({ below }: { below: string }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const first = document.getElementById(below)
    if (!first) return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(!entry!.isIntersecting && entry!.boundingClientRect.top < 0),
    )
    observer.observe(first)
    return () => observer.disconnect()
  }, [below])

  return (
    <div className="pointer-events-none sticky bottom-4 z-40 -mt-10 flex justify-end px-4 md:bottom-6 md:px-6">
      <Button
        size="lg"
        aria-label="Back to the top"
        inert={!visible}
        onClick={() => {
          window.history.replaceState(null, '', '/')
          window.scrollTo({ top: 0 })
        }}
        className="pointer-events-auto w-10 rounded-full px-0 shadow-md transition-[opacity,background-color] duration-200 after:-inset-x-1 inert:opacity-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-5"
      >
        <ArrowUp />
      </Button>
    </div>
  )
}
