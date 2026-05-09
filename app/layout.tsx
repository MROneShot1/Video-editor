import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: { default: 'CMA Studio', template: '%s | CMA Studio' },
  description: 'AI-powered Comparative Market Analysis for real estate agents. Go from subject property to polished seller presentation in under 5 minutes.',
  openGraph: {
    title: 'CMA Studio',
    description: 'CMA reports in minutes, not hours.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
