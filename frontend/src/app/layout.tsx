import type { Metadata } from 'next'
import { ReduxProvider } from '@/components/providers/ReduxProvider'
import './globals.css'

export const metadata: Metadata = {
  title: 'Tasko',
  description: 'Project management and todo app',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  )
}
