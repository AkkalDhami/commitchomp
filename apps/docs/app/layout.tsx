import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google"

import "./globals.css"
// import "commitchomp/style.css"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { cn } from "@/lib/utils"
import { SITE } from "@/lib/site"
import { Metadata, Route, Viewport } from "next"
import Link from "next/link"

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.title} | ${SITE.name}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: "Akkal", url: "https://github.com/akkaldhami" }],
  openGraph: { type: "website", siteName: SITE.name, locale: "en_US" },
  twitter: { card: "summary_large_image" },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        plusJakartaSans.variable
      )}
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <footer className="container mx-auto max-w-2xl px-4 py-10 text-sm text-muted-foreground">
          <Link
            className="underline text-foreground decoration-muted-foreground hover:decoration-foreground underline-offset-4"
            href={SITE.repo as Route}
            target="_blank"
            rel="noopener noreferrer"
          >
            Source on GitHub
          </Link>
        </footer>
      </body>
    </html>
  )
}
