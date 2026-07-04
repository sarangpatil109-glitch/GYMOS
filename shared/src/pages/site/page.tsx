import { getDashboardData } from "@shared/actions/dashboard"
import { configService } from "@shared/lib/config-service"
import { DashboardClient } from "./dashboard-client"

export const dynamic = "force-dynamic"

export default async function Dashboard() {
  const [dashboardResult, config] = await Promise.all([
    getDashboardData(),
    configService.getSettings(),
  ])

  const data = (dashboardResult.success ? dashboardResult.data : undefined) ?? {
    stats: { todayRevenue: 0, totalMembers: 0, todayAttendance: 0, pendingAmount: 0, pendingCount: 0 },
    expiringMembers: [],
    recentActivity: [],
    notifications: [],
  }

  return <DashboardClient gymName={config.gymName} {...data} />
}
