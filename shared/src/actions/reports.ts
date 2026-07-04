"use server"

import prisma from "@shared/lib/prisma"
import { startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths, eachMonthOfInterval } from "date-fns"

export async function getReportSummary() {
  try {
    const today = new Date()

    const [
      totalMembers,
      activeMembers,
      newMembersThisMonth,
      expiredMembers,
      inactiveMembers,
      todayAttendance,
      monthAttendance,
      todayRevenue,
      monthRevenue,
      yearRevenue,
      pendingPayments,
      partialPayments,
      allPayments,
    ] = await Promise.all([
      prisma.member.count(),
      prisma.member.count({ where: { status: "ACTIVE" } }),
      prisma.member.count({
        where: { joinDate: { gte: startOfMonth(today), lte: endOfMonth(today) } }
      }),
      prisma.member.count({ where: { status: "EXPIRED" } }),
      prisma.member.count({ where: { status: "INACTIVE" } }),
      prisma.attendance.count({
        where: { attendanceDate: { gte: startOfDay(today), lte: endOfDay(today) } }
      }),
      prisma.attendance.count({
        where: { attendanceDate: { gte: startOfMonth(today), lte: endOfMonth(today) } }
      }),
      prisma.payment.aggregate({
        where: { paymentDate: { gte: startOfDay(today), lte: endOfDay(today) }, status: "PAID" },
        _sum: { amount: true }
      }),
      prisma.payment.aggregate({
        where: { paymentDate: { gte: startOfMonth(today), lte: endOfMonth(today) }, status: "PAID" },
        _sum: { amount: true }
      }),
      prisma.payment.aggregate({
        where: { paymentDate: { gte: startOfYear(today), lte: endOfYear(today) }, status: "PAID" },
        _sum: { amount: true }
      }),
      prisma.payment.aggregate({
        where: { status: "PENDING" },
        _sum: { amount: true },
        _count: true
      }),
      prisma.payment.aggregate({
        where: { status: "PARTIAL" },
        _sum: { amount: true },
        _count: true
      }),
      prisma.payment.findMany({ select: { paymentMethod: true, amount: true, status: true } })
    ])

    const attendanceRate = totalMembers > 0 ? Math.round((todayAttendance / totalMembers) * 100) : 0

    // Payment method breakdown
    const methodBreakdown = allPayments.reduce((acc: Record<string, number>, p: { paymentMethod: string; amount: number; status: string }) => {
      if (p.status === "PAID") {
        acc[p.paymentMethod] = (acc[p.paymentMethod] || 0) + p.amount
      }
      return acc
    }, {})

    return {
      success: true,
      data: {
        members: { totalMembers, activeMembers, newMembersThisMonth, expiredMembers, inactiveMembers },
        attendance: { todayAttendance, monthAttendance, attendanceRate },
        revenue: {
          today: todayRevenue._sum.amount || 0,
          month: monthRevenue._sum.amount || 0,
          year: yearRevenue._sum.amount || 0,
        },
        payments: {
          pendingCount: pendingPayments._count,
          pendingAmount: pendingPayments._sum.amount || 0,
          partialCount: partialPayments._count,
          partialAmount: partialPayments._sum.amount || 0,
          methodBreakdown,
        }
      }
    }
  } catch (error) {
    console.error("Failed to fetch report summary:", error)
    return { success: false, error: "Failed to fetch report summary" }
  }
}

export async function getRevenueTrend() {
  try {
    const today = new Date()
    // Last 6 months
    const months = eachMonthOfInterval({
      start: subMonths(startOfMonth(today), 5),
      end: today
    })

    const data = await Promise.all(
      months.map(async (month) => {
        const result = await prisma.payment.aggregate({
          where: {
            paymentDate: { gte: startOfMonth(month), lte: endOfMonth(month) },
            status: "PAID"
          },
          _sum: { amount: true }
        })
        return {
          month: month.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
          revenue: result._sum.amount || 0
        }
      })
    )

    return { success: true, data }
  } catch (error) {
    console.error("Failed to fetch revenue trend:", error)
    return { success: false, error: "Failed to fetch revenue trend" }
  }
}

export async function getAttendanceTrend() {
  try {
    const today = new Date()
    const months = eachMonthOfInterval({
      start: subMonths(startOfMonth(today), 5),
      end: today
    })

    const data = await Promise.all(
      months.map(async (month) => {
        const count = await prisma.attendance.count({
          where: { attendanceDate: { gte: startOfMonth(month), lte: endOfMonth(month) } }
        })
        return {
          month: month.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
          attendance: count
        }
      })
    )

    return { success: true, data }
  } catch (error) {
    console.error("Failed to fetch attendance trend:", error)
    return { success: false, error: "Failed to fetch attendance trend" }
  }
}

export async function getMemberGrowth() {
  try {
    const today = new Date()
    const months = eachMonthOfInterval({
      start: subMonths(startOfMonth(today), 5),
      end: today
    })

    const data = await Promise.all(
      months.map(async (month) => {
        const count = await prisma.member.count({
          where: { joinDate: { gte: startOfMonth(month), lte: endOfMonth(month) } }
        })
        return {
          month: month.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
          members: count
        }
      })
    )

    return { success: true, data }
  } catch (error) {
    console.error("Failed to fetch member growth:", error)
    return { success: false, error: "Failed to fetch member growth" }
  }
}
