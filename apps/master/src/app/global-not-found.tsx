import { Inter } from "next/font/google"
import { SearchX, Home } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Page Not Found | GymOS",
  description: "The page you are looking for does not exist.",
}

export default function GlobalNotFound() {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="antialiased">
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-center text-foreground px-6">
          <div className="flex size-16 items-center justify-center rounded-full bg-muted">
            <SearchX className="size-8 text-muted-foreground" strokeWidth={1.5} />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-semibold">Page not found</h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              The page you&apos;re looking for doesn&apos;t exist or may have been moved.
            </p>
          </div>
          <Link
            href="/"
            className="mt-2 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:opacity-80"
          >
            <Home className="size-4" /> Back to Dashboard
          </Link>
        </div>
      </body>
    </html>
  )
}
