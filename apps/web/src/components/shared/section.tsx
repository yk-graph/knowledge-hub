export function Section({
  title,
  action,
  children,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-12 items-center justify-between gap-4">
        <h2 className="text-xl/7 font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function RowList({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y overflow-hidden rounded-lg border bg-card">{children}</ul>
}

export function Row({ children }: { children: React.ReactNode }) {
  return <li className="flex items-center gap-3 px-4 py-3">{children}</li>
}

export function RowText({ title, detail }: { title: string; detail: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="font-semibold break-words">{title}</p>
      <p className="text-sm break-words text-muted-foreground">{detail}</p>
    </div>
  )
}
