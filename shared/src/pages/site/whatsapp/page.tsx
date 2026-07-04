import { getTemplates, getMessageLogs, getWhatsAppDashboard, seedDefaultTemplates } from "@shared/actions/whatsapp"
import { getMembers } from "@shared/actions/members"
import { WhatsAppClientPage } from "./whatsapp-client-page"

export const dynamic = "force-dynamic"

export default async function WhatsAppPage() {
  // Seed default templates on first visit
  await seedDefaultTemplates()

  const [membersResult, templatesResult, logsResult, dashboardResult] = await Promise.all([
    getMembers(),
    getTemplates(),
    getMessageLogs(),
    getWhatsAppDashboard(),
  ])

  const members   = (membersResult.success   ? membersResult.data    : []) ?? []
  const templates = (templatesResult.success  ? templatesResult.data  : []) ?? []
  const logs      = (logsResult.success       ? logsResult.data       : []) ?? []
  const dashboard = dashboardResult.success  ? dashboardResult.data! : {
    sentToday: 0, scheduled: 0, expiringMembers: [], upcomingBirthdays: []
  }

  return (
    <div className="flex flex-col gap-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">WhatsApp Automation</h1>
          <p className="text-muted-foreground">
            Send personalised messages to members — powered by WhatsApp deep-links (v1).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 rounded-full text-xs font-medium px-3 py-1">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            DeepLink Mode (v1)
          </span>
        </div>
      </div>

      <WhatsAppClientPage
        members={members as any}
        templates={templates}
        logs={logs as any}
        dashboardData={dashboard as any}
      />
    </div>
  )
}
