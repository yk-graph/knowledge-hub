import type { Metadata } from 'next'

import './globals.css'

export const metadata: Metadata = {
  title: 'KnowledgeHub',
  description: "Find the current version of your store's knowledge, and improve it together.",
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className="antialiased">
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
