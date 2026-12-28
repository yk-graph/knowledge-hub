import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export function PageDialogContent({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <DialogContent
      overlayClassName="max-sm:top-14"
      className="max-sm:top-14 max-sm:bottom-0 max-sm:left-0 max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:translate-none max-sm:gap-5 max-sm:rounded-none max-sm:p-5 max-sm:shadow-none"
    >
      <DialogHeader>
        <DialogTitle className="break-words max-sm:text-2xl max-sm:font-bold">{title}</DialogTitle>
        {description && (
          <DialogDescription className="break-words max-sm:text-base">
            {description}
          </DialogDescription>
        )}
      </DialogHeader>
      {children}
    </DialogContent>
  )
}

export function PageDialogFooter({ children }: { children: React.ReactNode }) {
  return <DialogFooter className="max-sm:flex-col-reverse max-sm:gap-3">{children}</DialogFooter>
}
