import './globals.css'
import type { Metadata } from 'next'
import { env } from '@/lib/env'

export const metadata: Metadata = {
  title: `${env.appName} feedback system`,
  description: 'Two-dashboard AI feedback system'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
