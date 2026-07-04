"use server"

import prisma from "@shared/lib/prisma"
import { addDays, startOfDay, endOfDay } from "date-fns"
import { getReportSummary } from "@shared/actions/reports"

export interface DashboardActivityItem {
  id: string
  type: "member" | "payment" | "attendance" | "renewal"
  title: string
  subtitle: string
  time: Date
}

export interface ExpiringMember {
  id: string
  fullName: string
  photo: string | null
  membershipPlan: string
  daysLeft: number
}

export interface DashboardNotification {
  id: string
  type: "expiry" | "payment" | "birthday"
  title: string
  time: Date
}

/** Cheap, count-based notification feed — safe to call on every page (navbar bell). */
export async function getNotifications(): Promise<{ success: boolean; data: DashboardNotification[] }> {
  try {
    const today = new Date()
    const in5Days = addDays(today, 5)

    const [expiringCount, pendingCount, birthdayCandidates] = await Promise.all([
      prisma.member.count({
        where: {
          status: "ACTIVE",
          membershipExpiry: { gte: startOfDay(today), lte: endOfDay(in5Days) },
        },
      }),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.member.findMany({
        where: { dateOfBirth: { not: null } },
        select: { id: true, fullName: true, dateOfBirth: true },
      }),
    ])

    const todayMonthDay = `${today.getMonth()}-${today.getDate()}`
    const birthdaysToday = birthdayCandidates.filter((m) => {
      if (!m.dateOfBirth) return false
      const dob = new Date(m.dateOfBirth)
      return `${dob.getMonth()}-${dob.getDate()}` === todayMonthDay
    })

    const notifications: DashboardNotification[] = [
      ...(expiringCount > 0
        ? [{
            id: "notif-expiring",
            type: "expiry" as const,
            title: `${expiringCount} membership${expiringCount === 1 ? "" : "s"} expiring soon`,
            time: today,
          }]
        : []),
      ...(pendingCount > 0
        ? [{
            id: "notif-pending",
            type: "payment" as const,
            title: `${pendingCount} payment${pendingCount === 1 ? "" : "s"} pending confirmation`,
            time: today,
          }]
        : []),
      ...birthdaysToday.map((m) => ({
        id: `notif-birthday-${m.id}`,
        type: "birthday" as const,
        title: `${m.fullName}'s birthday today! 🎂`,
        time: today,
      })),
    ]

    return { success: true, data: notifications }
  } catch (error) {
    console.error("Failed to fetch notifications:", error)
    return { success: true, data: [] }
  }
}

export async function getDashboardData() {
  try {
    const today = new Date()
    const in5Days = addDays(today, 5)

    const [summaryResult, expiringMembers, recentMembers, recentPayments, recentAttendance, notificationsResult] =
      await Promise.all([
        getReportSummary(),
        prisma.member.findMany({
          where: {
            status: "ACTIVE",
            membershipExpiry: { gte: startOfDay(today), lte: endOfDay(in5Days) },
          },
          orderBy: { membershipExpiry: "asc" },
          take: 5,
        }),
        prisma.member.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
        prisma.payment.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
          include: { member: true },
        }),
        prisma.attendance.findMany({
          orderBy: { checkIn: "desc" },
          take: 5,
          include: { member: true },
        }),
        getNotifications(),
      ])

    const expiring: ExpiringMember[] = expiringMembers.map((m) => ({
      id: m.id,
      fullName: m.fullName,
      photo: m.photo,
      membershipPlan: m.membershipPlan,
      daysLeft: Math.max(0, Math.ceil((m.membershipExpiry.getTime() - today.getTime()) / 86_400_000)),
    }))

    const activity: DashboardActivityItem[] = [
      ...recentMembers.map((m): DashboardActivityItem => ({
        id: `member-${m.id}`,
        type: "member",
        title: "New member joined",
        subtitle: `${m.fullName} signed up for ${m.membershipPlan} Plan`,
        time: m.createdAt,
      })),
      ...recentPayments.map((p): DashboardActivityItem => ({
        id: `payment-${p.id}`,
        type: p.notes === "Membership Renewal" ? "renewal" : "payment",
        title: p.notes === "Membership Renewal" ? "Membership renewed" : "Payment received",
        subtitle:
          p.notes === "Membership Renewal"
            ? `${p.member.fullName} renewed for ${p.membershipPlan}`
            : `₹${p.amount.toLocaleString()} from ${p.member.fullName} (${p.membershipPlan})`,
        time: p.createdAt,
      })),
      ...recentAttendance.map((a): DashboardActivityItem => ({
        id: `attendance-${a.id}`,
        type: "attendance",
        title: "Attendance marked",
        subtitle: `${a.member.fullName} checked in`,
        time: a.checkIn,
      })),
    ]
      .sort((a, b) => b.time.getTime() - a.time.getTime())
      .slice(0, 6)

    const summary = summaryResult.success ? summaryResult.data : null

    return {
      success: true,
      data: {
        stats: {
          todayRevenue: summary?.revenue.today ?? 0,
          totalMembers: summary?.members.totalMembers ?? 0,
          todayAttendance: summary?.attendance.todayAttendance ?? 0,
          pendingAmount: summary?.payments.pendingAmount ?? 0,
          pendingCount: summary?.payments.pendingCount ?? 0,
        },
        expiringMembers: expiring,
        recentActivity: activity,
        notifications: notificationsResult.data,
      },
    }
  } catch (error) {
    console.error("Failed to fetch dashboard data:", error)
    return { success: false, error: "Failed to fetch dashboard data" }
  }
}
