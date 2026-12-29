'use client'

import { LoaderCircle } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'

export function LoadingOverlay() {
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const keepOpen = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
    }
    dialog.addEventListener('keydown', keepOpen)
    dialog.showModal()
    return () => {
      dialog.removeEventListener('keydown', keepOpen)
      dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label="Loading"
      onCancel={(event) => event.preventDefault()}
      className="fixed inset-0 size-full max-h-none max-w-none cursor-wait place-items-center bg-foreground/40 text-background transition-opacity delay-150 duration-150 outline-none backdrop:bg-transparent open:grid starting:open:opacity-0"
    >
      <LoaderCircle className="size-10 animate-spin" />
    </dialog>
  )
}
