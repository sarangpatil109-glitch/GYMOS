"use client"

import dynamic from "next/dynamic"
import { ChartCardSkeleton } from "@shared/components/dashboard/skeleton-loaders"
import { Separator } from "@shared/components/ui/separator"

// Recharts is heavy — code-split each report chart and skip SSR for it.
const RevenueTrendChart = dynamic(
  () => import("./revenue-trend-chart").then((m) => m.RevenueTrendChart),
  { ssr: false, loading: () => <ChartCardSkeleton /> }
)
const AttendanceTrendChart = dynamic(
  () => import("./attendance-trend-chart").then((m) => m.AttendanceTrendChart),
  { ssr: false, loading: () => <ChartCardSkeleton /> }
)
const MemberGrowthChart = dynamic(
  () => import("./member-growth-chart").then((m) => m.MemberGrowthChart),
  { ssr: false, loading: () => <ChartCardSkeleton /> }
)
const PaymentMethodChart = dynamic(
  () => import("./payment-method-chart").then((m) => m.PaymentMethodChart),
  { ssr: false, loading: () => <ChartCardSkeleton /> }
)

interface ReportsChartsProps {
  revenueTrend: { month: string; revenue: number }[]
  attendanceTrend: any[]
  memberGrowth: any[]
  paymentBreakdown: Record<string, number>
}

export function ReportsCharts({
  revenueTrend,
  attendanceTrend,
  memberGrowth,
  paymentBreakdown,
}: ReportsChartsProps) {
  return (
    <>
      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-4">Revenue & Attendance</h2>
        <div className="grid gap-6 lg:grid-cols-3">
          <RevenueTrendChart data={revenueTrend} />
          <AttendanceTrendChart data={attendanceTrend} />
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-4">Members & Payments</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <MemberGrowthChart data={memberGrowth} />
          <PaymentMethodChart breakdown={paymentBreakdown} />
        </div>
      </div>
    </>
  )
}
