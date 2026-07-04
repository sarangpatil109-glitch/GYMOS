import type { Metadata } from "next"
import { ThemeProvider } from "@shared/components/theme-provider"
import { SidebarProvider } from "@shared/components/ui/sidebar"
import { AppSidebar } from "@shared/components/app-sidebar"
import { TopNavbar } from "@shared/components/top-navbar"
import { configService } from "@shared/lib/config-service"
import { demoService } from "@shared/lib/demo.service"
import { DemoProvider } from "@shared/providers/demo-provider"
import { Toaster } from "sonner"
import { getNotifications } from "@shared/actions/dashboard"
import { PageTransition } from "@shared/components/page-transition"

export async function buildSiteMetadata(): Promise<Metadata> {
  const config = await configService.getSettings()
  return {
    title: `${config.gymName} | Management Dashboard`,
    description: "Premium Gym Management Software",
  }
}

/**
 * The gym-management app shell — sidebar, top navbar, theme, and demo-mode
 * provider. Shared between the Master Software and the Customer Template.
 *
 * `forceDisableDemo` is the one behavioral fork between the two: the Master
 * Software passes `true` so the activation popup / action guard can never
 * trigger, regardless of what's stored in GymSetting/License. The Customer
 * Template (and the Demo Website built from it) pass `false` and behave
 * exactly as before, gated by the real demo/license state.
 */
export async function SiteLayout({
  children,
  forceDisableDemo,
}: {
  children: React.ReactNode
  forceDisableDemo: boolean
}) {
  const [isDemoMode, config, notificationsResult] = await Promise.all([
    forceDisableDemo ? Promise.resolve(false) : demoService.isDemoMode(),
    configService.getSettings(),
    getNotifications(),
  ])

  const activationConfig = {
    offerTitle: config.activationOfferTitle ?? "Launch Offer",
    price: config.activationPrice ?? 999,
    currency: config.activationCurrency ?? "₹",
    priceSuffix: config.activationPriceSuffix ?? "One-Time Payment",
    supportWhatsApp: config.activationSupportWhatsApp ?? "",
    benefits: config.activationBenefits ?? [
      "Unlimited Members",
      "Attendance Tracking",
      "Payments & Billing",
      "Advanced Reports",
      "WhatsApp Automation",
      "Free Future Updates",
    ],
  }

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <DemoProvider
        initialIsDemoMode={isDemoMode}
        forceDisabled={forceDisableDemo}
        activationConfig={activationConfig}
      >
        <SidebarProvider>
          <AppSidebar gymName={config.gymName} />
          <div className="flex flex-col flex-1 w-full min-h-screen">
            <TopNavbar
              ownerName={config.ownerName || "Owner"}
              gymName={config.gymName}
              logo={config.logo}
              notifications={notificationsResult.data}
            />
            <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
              <div className="mx-auto max-w-[1400px]">
                <PageTransition>{children}</PageTransition>
              </div>
            </main>
          </div>
        </SidebarProvider>
      </DemoProvider>
      <Toaster richColors closeButton position="top-right" expand toastOptions={{ className: "font-sans" }} />
    </ThemeProvider>
  )
}
