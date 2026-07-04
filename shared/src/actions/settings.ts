"use server"

import { revalidatePath } from "next/cache"
import prisma from "@shared/lib/prisma"
import { configService } from "@shared/lib/config-service"
import { licenseService } from "@shared/lib/license.service"
import { backupService } from "@shared/lib/backup.service"
import { hashPassword } from "@shared/lib/password"
import { z } from "zod"
import { withActionGuard } from "@shared/lib/action-guard"

// ──────────────────────────────────────────────────────
// GymSetting CRUD
// ──────────────────────────────────────────────────────

export async function getSettings() {
  try {
    const settings = await configService.getSettings()
    return { success: true, data: settings }
  } catch {
    return { success: false, error: "Failed to load settings" }
  }
}

// Whitelist of editable GymSetting fields — deliberately excludes id/createdAt/updatedAt
// so a settings form re-posting its own loaded config can never touch those.
const gymSettingSchema = z.object({
  gymName: z.string().min(1).max(120),
  ownerName: z.string().max(120),
  phone: z.string().max(20),
  email: z.string().email().or(z.literal("")),
  address: z.string().max(500),
  website: z.string().max(200),
  gstNumber: z.string().max(30),
  logo: z.string().max(500),
  favicon: z.string().max(500),
  primaryColor: z.string().max(30),
  sidebarStyle: z.enum(["dark", "light"]),
  currency: z.string().max(10),
  currencySymbol: z.string().max(5),
  dateFormat: z.string().max(20),
  timeFormat: z.string().max(10),
  timezone: z.string().max(60),
  language: z.string().max(10),
  membershipReminderEnabled: z.boolean(),
  birthdayReminderEnabled: z.boolean(),
  paymentReminderEnabled: z.boolean(),
  reminderDays: z.number().int().min(0).max(90),
  whatsappNumber: z.string().max(20),
  whatsappCountryCode: z.string().max(6),
  messageSignature: z.string().max(200),
  isDemoMode: z.boolean(),
}).partial()

export const saveSettings = withActionGuard(async (data: Record<string, unknown>) => {
  const parsed = gymSettingSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid settings data" }
  }

  try {
    await prisma.gymSetting.upsert({
      where: { id: "SINGLETON" },
      update: parsed.data,
      create: { id: "SINGLETON", ...parsed.data },
    })
    configService.invalidate()
    revalidatePath("/settings")
    revalidatePath("/")          // refresh dashboard gym name etc.
    return { success: true }
  } catch (error) {
    console.error("Failed to save settings:", error)
    return { success: false, error: "Failed to save settings" }
  }
})

// ──────────────────────────────────────────────────────
// Staff CRUD
// ──────────────────────────────────────────────────────

export async function getStaff() {
  try {
    const staff = await prisma.staff.findMany({ orderBy: { createdAt: "desc" } })
    return { success: true, data: staff }
  } catch {
    return { success: false, error: "Failed to fetch staff" }
  }
}

const staffSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address"),
  role: z.enum(["OWNER", "MANAGER", "RECEPTION", "TRAINER"]),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const createStaff = withActionGuard(async (data: {
  name: string; phone: string; email: string; role: string; password: string
}) => {
  const parsed = staffSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid staff data" }
  }

  try {
    const staff = await prisma.staff.create({
      data: { ...parsed.data, password: hashPassword(parsed.data.password) },
    })
    revalidatePath("/settings")
    return { success: true, data: staff }
  } catch (error: any) {
    if (error.code === "P2002") {
      return { success: false, error: "A staff member with this email already exists." }
    }
    return { success: false, error: "Failed to create staff member" }
  }
})

const staffUpdateSchema = staffSchema.partial()

export const updateStaff = withActionGuard(async (id: string, data: Record<string, unknown>) => {
  const parsed = staffUpdateSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid staff data" }
  }

  try {
    const updateData = { ...parsed.data }
    if (updateData.password) {
      updateData.password = hashPassword(updateData.password)
    }
    const staff = await prisma.staff.update({ where: { id }, data: updateData })
    revalidatePath("/settings")
    return { success: true, data: staff }
  } catch {
    return { success: false, error: "Failed to update staff member" }
  }
})

export const deleteStaff = withActionGuard(async (id: string) => {
  try {
    await prisma.staff.delete({ where: { id } })
    revalidatePath("/settings")
    return { success: true }
  } catch {
    return { success: false, error: "Failed to delete staff member" }
  }
})

// ──────────────────────────────────────────────────────
// Backup
// ──────────────────────────────────────────────────────

export const createBackup = withActionGuard(async () => {
  return backupService.createBackup()
})

export async function getBackupHistory() {
  try {
    const logs = await backupService.getBackupHistory()
    return { success: true, data: logs }
  } catch {
    return { success: false, error: "Failed to fetch backup history" }
  }
}

export const restoreBackup = withActionGuard(async (filename: string) => {
  const result = await backupService.restoreBackup(filename)
  if (result.success) {
    configService.invalidate()
    revalidatePath("/")
    revalidatePath("/members")
    revalidatePath("/payments")
    revalidatePath("/attendance")
    revalidatePath("/settings")
  }
  return result
})

// ──────────────────────────────────────────────────────
// License
// ──────────────────────────────────────────────────────

export async function getLicense() {
  try {
    const info = await licenseService.getLicense()
    return { success: true, data: info }
  } catch {
    return { success: false, error: "Failed to fetch license" }
  }
}

export const activateLicense = withActionGuard(async (key: string) => {
  try {
    const result = await licenseService.activate(key)
    if (result.success) {
      // Disable demo mode on activation
      await saveSettings({ isDemoMode: false })
    }
    revalidatePath("/settings")
    return result
  } catch {
    return { success: false, message: "Activation failed" }
  }
})

// ──────────────────────────────────────────────────────
// System Info
// ──────────────────────────────────────────────────────

export async function getSystemInfo() {
  try {
    const [memberCount, paymentCount, backupCount, lastBackup] = await Promise.all([
      prisma.member.count(),
      prisma.payment.count(),
      prisma.backupLog.count(),
      prisma.backupLog.findFirst({ orderBy: { createdAt: "desc" } }),
    ])

    return {
      success: true,
      data: {
        version: "1.0.0",
        dbType: "SQLite",
        memberCount,
        paymentCount,
        backupCount,
        lastBackup: lastBackup?.createdAt ?? null,
        status: "Operational",
      }
    }
  } catch {
    return { success: false, error: "Failed to fetch system info" }
  }
}
