import {
  getReportSummary,
  getRevenueTrend,
  getAttendanceTrend,
  getMemberGrowth,
} from "@shared/actions/reports"
import { ReportCard } from "@shared/components/reports/report-card"
import { ReportsCharts } from "@shared/components/reports/reports-charts"
import { ExportToolbar } from "@shared/components/reports/export-toolbar"
import {
  IndianRupee,
  TrendingUp,
  Users,
  UserPlus,
  Clock,
  Activity,
} from "lucide-react"
import { Separator } from "@shared/components/ui/separator"

export const dynamic = "force-dynamic"

export default async function ReportsPage() {
  const [summaryResult, revenueTrendResult, attendanceTrendResult, memberGrowthResult] =
    await Promise.all([
      getReportSummary(),
      getRevenueTrend(),
      getAttendanceTrend(),
      getMemberGrowth(),
    ])

  const summary = (summaryResult.success ? summaryResult.data : null) ?? null
  const revenueTrend = revenueTrendResult.success ? revenueTrendResult.data : []
  const attendanceTrend = attendanceTrendResult.success ? attendanceTrendResult.data : []
  const memberGrowth = memberGrowthResult.success ? memberGrowthResult.data : []

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">
            Business overview and performance insights.
          </p>
        </div>
        <ExportToolbar summary={summary} />
      </div>

      {/* ─── Summary Cards ─────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ReportCard
          title="Today's Revenue"
          value={`₹${(summary?.revenue.today ?? 0).toLocaleString()}`}
          subtitle="Collected today"
          icon={IndianRupee}
          iconColor="text-emerald-500"
          iconBg="bg-emerald-500/10"
        />
        <ReportCard
          title="Monthly Revenue"
          value={`₹${(summary?.revenue.month ?? 0).toLocaleString()}`}
          subtitle="This month"
          icon={TrendingUp}
          iconColor="text-primary"
          iconBg="bg-primary/10"
        />
        <ReportCard
          title="Active Members"
          value={summary?.members.activeMembers ?? 0}
          subtitle={`of ${summary?.members.totalMembers ?? 0} total`}
          icon={Users}
          iconColor="text-blue-500"
          iconBg="bg-blue-500/10"
        />
        <ReportCard
          title="New Members"
          value={summary?.members.newMembersThisMonth ?? 0}
          subtitle="Joined this month"
          icon={UserPlus}
          iconColor="text-violet-500"
          iconBg="bg-violet-500/10"
        />
        <ReportCard
          title="Pending Payments"
          value={summary?.payments.pendingCount ?? 0}
          subtitle={`₹${(summary?.payments.pendingAmount ?? 0).toLocaleString()} outstanding`}
          icon={Clock}
          iconColor="text-rose-500"
          iconBg="bg-rose-500/10"
        />
        <ReportCard
          title="Attendance Rate"
          value={`${summary?.attendance.attendanceRate ?? 0}%`}
          subtitle={`${summary?.attendance.todayAttendance ?? 0} checked-in today`}
          icon={Activity}
          iconColor="text-amber-500"
          iconBg="bg-amber-500/10"
        />
      </div>

      <Separator />

      <ReportsCharts
        revenueTrend={revenueTrend ?? []}
        attendanceTrend={attendanceTrend ?? []}
        memberGrowth={memberGrowth ?? []}
        paymentBreakdown={summary?.payments.methodBreakdown ?? {}}
      />

      <Separator />

      {/* ─── Detailed Report Sections ─────────────────────────────── */}
      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-6">Detailed Reports</h2>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Revenue Report */}
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)] space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <IndianRupee className="size-4 text-emerald-500" /> Revenue Report
            </h3>
            <div className="space-y-3">
              {[
                { label: "Today", value: `₹${(summary?.revenue.today ?? 0).toLocaleString()}` },
                { label: "This Month", value: `₹${(summary?.revenue.month ?? 0).toLocaleString()}` },
                { label: "This Year", value: `₹${(summary?.revenue.year ?? 0).toLocaleString()}` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm border-b border-dashed pb-2 last:border-0">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Member Report */}
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)] space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Users className="size-4 text-blue-500" /> Member Report
            </h3>
            <div className="space-y-3">
              {[
                { label: "Total Members", value: summary?.members.totalMembers ?? 0 },
                { label: "Active", value: summary?.members.activeMembers ?? 0 },
                { label: "New This Month", value: summary?.members.newMembersThisMonth ?? 0 },
                { label: "Expired", value: summary?.members.expiredMembers ?? 0 },
                { label: "Inactive", value: summary?.members.inactiveMembers ?? 0 },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm border-b border-dashed pb-2 last:border-0">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Attendance & Payment Report */}
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)] space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Activity className="size-4 text-amber-500" /> Attendance Report
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Today", value: summary?.attendance.todayAttendance ?? 0 },
                  { label: "This Month", value: summary?.attendance.monthAttendance ?? 0 },
                  { label: "Rate", value: `${summary?.attendance.attendanceRate ?? 0}%` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-sm border-b border-dashed pb-2 last:border-0">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)] space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Clock className="size-4 text-rose-500" /> Payment Report
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Pending Amount", value: `₹${(summary?.payments.pendingAmount ?? 0).toLocaleString()}` },
                  { label: "Pending Count", value: summary?.payments.pendingCount ?? 0 },
                  { label: "Partial Count", value: summary?.payments.partialCount ?? 0 },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-sm border-b border-dashed pb-2 last:border-0">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
