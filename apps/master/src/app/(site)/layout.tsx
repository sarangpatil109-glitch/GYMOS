import "../globals.css"
import { Inter } from "next/font/google"
import { SiteLayout, buildSiteMetadata } from "@shared/pages/site/layout"

const inter = Inter({ subsets: ["latin"] })

export const generateMetadata = buildSiteMetadata

// Master Software always runs fully unlocked — demo mode can never activate
// here, regardless of what's stored in GymSetting/License.
export default function MasterSiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <SiteLayout forceDisableDemo>{children}</SiteLayout>
      </body>
    </html>
  )
}
