import "../globals.css"
import { Inter } from "next/font/google"
import { SiteLayout, buildSiteMetadata } from "@shared/pages/site/layout"

const inter = Inter({ subsets: ["latin"] })

export const generateMetadata = buildSiteMetadata

// Customer Template runs with real demo/license gating — this is the
// behavioral difference from Master. The Demo Website is this same template
// deployed with GymSetting.isDemoMode forced on via its injected config.json.
export default function CustomerSiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <SiteLayout forceDisableDemo={false}>{children}</SiteLayout>
      </body>
    </html>
  )
}
