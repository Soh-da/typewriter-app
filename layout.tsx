import type { Metadata } from 'next'
import { Special_Elite, Playfair_Display } from 'next/font/google'
import './globals.css'

const specialElite = Special_Elite({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-typewriter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'The Illustrated Typewriter',
  description: 'Type a scene. Watch it come alive.',
  openGraph: {
    title: 'The Illustrated Typewriter',
    description: 'Type a scene. Watch it come alive.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${specialElite.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  )
}
