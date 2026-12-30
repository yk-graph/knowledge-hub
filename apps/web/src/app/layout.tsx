import type { Metadata } from 'next'
import { Figtree } from 'next/font/google'

import './globals.css'

const figtree = Figtree({ subsets: ['latin', 'latin-ext'], variable: '--font-figtree' })

export const metadata: Metadata = {
  title: 'KnowledgeHub',
  description: "Find the current version of your store's knowledge, and improve it together.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${figtree.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
