"use server"

import { revalidatePath } from "next/cache"
import prisma from "@shared/lib/prisma"
import { startOfDay, endOfDay } from "date-fns"
import { withActionGuard } from "@shared/lib/action-guard"

export async function getTodayAttendance() {
  try {
    const today = new Date()
    const attendance = await prisma.attendance.findMany({
      where: {
        attendanceDate: {
          gte: startOfDay(today),
          lte: endOfDay(today),
        }
      },
      include: {
        member: true
      },
      orderBy: {
        checkIn: "desc"
      }
    })
    return { success: true, data: attendance }
  } catch (error) {
    console.error("Failed to fetch today's attendance:", error)
    return { success: false, error: "Failed to fetch today's attendance" }
  }
}

export const checkIn = withActionGuard(async (memberId: string) => {
  try {
    // Check if already checked in today
    const today = new Date()
    const existing = await prisma.attendance.findFirst({
      where: {
        memberId,
        attendanceDate: {
          gte: startOfDay(today),
          lte: endOfDay(today),
        }
      }
    })

    if (existing) {
      return { success: false, error: "Member already checked in today" }
    }

    const attendance = await prisma.attendance.create({
      data: {
        memberId,
        attendanceDate: new Date(),
        checkIn: new Date(),
      },
      include: {
        member: true
      }
    })
    
    revalidatePath("/attendance")
    revalidatePath("/") // update dashboard
    return { success: true, data: attendance }
  } catch (error) {
    console.error("Failed to check in:", error)
    return { success: false, error: "Failed to check in" }
  }
})

export const checkOut = withActionGuard(async (attendanceId: string) => {
  try {
    const attendance = await prisma.attendance.update({
      where: { id: attendanceId },
      data: {
        checkOut: new Date()
      },
      include: {
        member: true
      }
    })
    
    revalidatePath("/attendance")
    revalidatePath("/")
    return { success: true, data: attendance }
  } catch (error) {
    console.error("Failed to check out:", error)
    return { success: false, error: "Failed to check out" }
  }
})

export async function getMemberAttendance(memberId: string) {
  try {
    const attendance = await prisma.attendance.findMany({
      where: { memberId },
      orderBy: { checkIn: "desc" }
    })
    return { success: true, data: attendance }
  } catch (error) {
    console.error("Failed to fetch member attendance:", error)
    return { success: false, error: "Failed to fetch member attendance" }
  }
}
