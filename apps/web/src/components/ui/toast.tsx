'use client'

import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { cn } from 'cn'

const toast = ToastPrimitive.createToastManager()

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()
  return toasts.map((item) => (
    <ToastPrimitive.Root
      key={item.id}
      toast={item}
      data-slot="toast"
      className="flex min-h-12 w-full items-center rounded-md bg-foreground px-4 py-1 text-background transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0"
    >
      <ToastPrimitive.Content className="min-w-0 flex-1">
        <ToastPrimitive.Title className="text-sm font-medium break-words" />
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ))
}

function Toaster({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    <ToastPrimitive.Provider toastManager={toast} limit={1}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toaster"
          className={cn(
            'fixed bottom-6 left-1/2 z-60 flex w-[calc(100%-2rem)] max-w-89.5 -translate-x-1/2 flex-col gap-2',
            className,
          )}
          {...props}
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

export { toast, Toaster }
