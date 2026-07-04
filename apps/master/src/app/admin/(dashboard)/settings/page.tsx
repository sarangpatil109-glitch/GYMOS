import prisma from "@shared/lib/prisma"
import { SettingsForm } from "./settings-form"

export default async function SettingsPage() {
  const settings = await prisma.adminSetting.upsert({
    where: { id: "SINGLETON" },
    update: {},
    create: {},
  })

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Admin Settings</h2>
        <p className="text-muted-foreground mt-1">Configure global white-label engine settings.</p>
      </div>

      <SettingsForm
        initial={{
          businessName: settings.businessName,
          supportEmail: settings.supportEmail,
          supportWhatsApp: settings.supportWhatsApp,
          currency: settings.currency,
          demoPrice: settings.demoPrice,
          defaultTheme: settings.defaultTheme,
        }}
      />
    </div>
  )
}
