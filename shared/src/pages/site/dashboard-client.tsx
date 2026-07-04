"use client"

import { Users, CreditCard, Activity, CalendarCheck } from "lucide-react"
import { motion } from "framer-motion"
import dynamic from "next/dynamic"

import { StatCard } from "@shared/components/dashboard/stat-card"
import { QuickActions } from "@shared/components/dashboard/quick-actions"
import { RecentActivity } from "@shared/components/dashboard/recent-activity"
import { MembershipExpiry } from "@shared/components/dashboard/membership-expiry"
import { NotificationsWidget } from "@shared/components/dashboard/notifications-widget"
import { ChartCardSkeleton } from "@shared/components/dashboard/skeleton-loaders"
import type { DashboardActivityItem, DashboardNotification, ExpiringMember } from "@shared/actions/dashboard"

// Recharts is heavy — code-split and skip SSR for it entirely.
const RevenueChart = dynamic(() => import("@shared/components/dashboard/revenue-chart").then(m => m.RevenueChart), {
  ssr: false,
  loading: () => <ChartCardSkeleton />,
})
const AttendanceChart = dynamic(() => import("@shared/components/dashboard/attendance-chart").then(m => m.AttendanceChart), {
  ssr: false,
  loading: () => <ChartCardSkeleton />,
})

interface DashboardClientProps {
  gymName: string
  stats: {
    todayRevenue: number
    totalMembers: number
    todayAttendance: number
    pendingAmount: number
    pendingCount: number
  }
  expiringMembers: ExpiringMember[]
  recentActivity: DashboardActivityItem[]
  notifications: DashboardNotification[]
}

export function DashboardClient({ gymName, stats, expiringMembers, recentActivity, notifications }: DashboardClientProps) {
  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good Morning"
    if (hour < 18) return "Good Afternoon"
    return "Good Evening"
  }

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-1"
      >
        <h1 className="text-3xl font-bold tracking-tight">{greeting()} 👋</h1>
        <p className="text-muted-foreground text-lg">
          Welcome back to <span className="font-semibold text-foreground">{gymName}</span>
        </p>
      </motion.div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          index={0}
          title="Today's Revenue"
          value={`₹${stats.todayRevenue.toLocaleString()}`}
          subtitle="collected today"
          icon={CreditCard}
        />
        <StatCard
          index={1}
          title="Total Members"
          value={stats.totalMembers.toLocaleString()}
          subtitle="registered members"
          icon={Users}
        />
        <StatCard
          index={2}
          title="Today's Attendance"
          value={stats.todayAttendance.toLocaleString()}
          subtitle="checked in today"
          icon={CalendarCheck}
        />
        <StatCard
          index={3}
          title="Pending Payments"
          value={`₹${stats.pendingAmount.toLocaleString()}`}
          subtitle={`from ${stats.pendingCount} member${stats.pendingCount === 1 ? "" : "s"}`}
          icon={Activity}
        />
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 h-[400px]">
          <RevenueChart />
        </div>
        <div className="col-span-3 h-[400px]">
          <AttendanceChart />
        </div>
      </div>

      {/* Data Widgets Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-4">
        <div className="col-span-1 h-[380px]">
          <MembershipExpiry members={expiringMembers} />
        </div>
        <div className="col-span-1 h-[380px]">
          <RecentActivity activities={recentActivity} />
        </div>
        <div className="col-span-1 h-[380px]">
          <NotificationsWidget notifications={notifications} />
        </div>
      </div>
    </div>
  )
}
