import { Inter } from "next/font/google"
import { ThemeProvider } from "@shared/components/theme-provider"
import { Toaster } from "sonner"
import type { Metadata } from "next"
import "../globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "GymOS Admin | SaaS Engine",
  description: "Internal Admin Panel for GymOS",
}

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Toaster richColors closeButton position="top-right" theme="dark" toastOptions={{ className: "font-sans" }} />
      </body>
    </html>
  )
}
