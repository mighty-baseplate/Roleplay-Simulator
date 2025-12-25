import type { Metadata } from 'next'
import '../styles/globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { GitHubLink } from '@/components/github-link'

export const metadata: Metadata = {
  title: 'AI Roleplay Chat Simulator',
  description: 'Immersive roleplay conversations with AI-powered characters featuring dynamic emotions and professional voice synthesis',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
          <GitHubLink />
        </ThemeProvider>
      </body>
    </html>
  )
}
