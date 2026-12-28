export function AuthPage({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-100 flex-col justify-center gap-6 p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <p className="text-lg/7 font-semibold text-primary">KnowledgeHub</p>
        <h1 className="text-2xl font-bold break-words">{title}</h1>
        {description && <p className="break-words text-muted-foreground">{description}</p>}
      </div>
      {children}
    </main>
  )
}
