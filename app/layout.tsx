import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EduConnect — Collège Moderne Bouaké Dar Es Salam',
  description: 'Plateforme communautaire des élèves et professeurs du Collège Moderne Bouaké Dar Es Salam',
  manifest: '/manifest.json',
  themeColor: '#1a3a5c',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="EduConnect" />
      </head>
      <body>{children}</body>
    </html>
  )
}
