"use server"

import { revalidatePath } from "next/cache"
import prisma from "@shared/lib/prisma"
import { messagingService } from "@shared/lib/messaging/messaging.service"
import { interpolate, DEFAULT_TEMPLATES, TemplateVars } from "@shared/lib/messaging/template-interpolator"
import { configService } from "@shared/lib/config-service"
import { format } from "date-fns"
import { withActionGuard } from "@shared/lib/action-guard"

// ──────────────────────────────────────────────────────
// Template CRUD
// ──────────────────────────────────────────────────────

export async function getTemplates() {
  try {
    const templates = await prisma.messageTemplate.findMany({
      orderBy: { createdAt: "asc" }
    })
    return { success: true, data: templates }
  } catch {
    return { success: false, error: "Failed to fetch templates" }
  }
}

export const upsertTemplate = withActionGuard(async (data: {
  id?: string
  name: string
  type: string
  subject: string
  body: string
}) => {
  try {
    const template = data.id
      ? await prisma.messageTemplate.update({ where: { id: data.id }, data })
      : await prisma.messageTemplate.create({ data })
    revalidatePath("/whatsapp")
    return { success: true, data: template }
  } catch {
    return { success: false, error: "Failed to save template" }
  }
})

export const deleteTemplate = withActionGuard(async (id: string) => {
  try {
    await prisma.messageTemplate.delete({ where: { id } })
    revalidatePath("/whatsapp")
    return { success: true }
  } catch {
    return { success: false, error: "Failed to delete template" }
  }
})

// ──────────────────────────────────────────────────────
// Message preparation + dispatch
// ──────────────────────────────────────────────────────

async function buildBody(templateType: string, memberId: string, customBody?: string): Promise<string> {
  const config = await configService.getSettings()
  const member = await prisma.member.findUnique({ where: { id: memberId } })
  if (!member) throw new Error("Member not found")

  // Try DB template first; fall back to built-in defaults
  let rawBody = customBody
  if (!rawBody) {
    const dbTemplate = await prisma.messageTemplate.findFirst({
      where: { type: templateType, isActive: true }
    })
    rawBody = dbTemplate?.body ?? DEFAULT_TEMPLATES[templateType] ?? ""
  }

  const vars: TemplateVars = {
    name: member.fullName,
    phone: member.phone,
    plan: member.membershipPlan,
    expiry: format(new Date(member.membershipExpiry), "dd MMM yyyy"),
    amount: member.pendingAmount.toString(),
    gymName: config.gymName,
    days: String(Math.ceil((new Date(member.membershipExpiry).getTime() - Date.now()) / 86_400_000)),
  }

  return interpolate(rawBody ?? "", vars)
}

export const prepareMessage = withActionGuard(async (memberId: string, templateType: string, customBody?: string) => {
  try {
    const body = await buildBody(templateType, memberId, customBody)
    const member = await prisma.member.findUnique({ where: { id: memberId } })
    if (!member) return { success: false, error: "Member not found" }

    // Build the deep-link so we can return it to the UI
    const result = await messagingService.send({
      to: member.phone,
      body,
      memberId,
      templateType,
    })

    // Log the prepared message
    await prisma.messageLog.create({
      data: {
        memberId,
        templateType,
        body,
        status: "PREPARED",
        provider: messagingService.providerName,
      }
    })

    revalidatePath("/whatsapp")
    return { success: true, deepLink: result.deepLink, body, member }
  } catch (error) {
    return { success: false, error: String(error) }
  }
})

export const markMessageSent = withActionGuard(async (logId: string) => {
  try {
    await prisma.messageLog.update({ where: { id: logId }, data: { status: "SENT" } })
    revalidatePath("/whatsapp")
    return { success: true }
  } catch {
    return { success: false, error: "Failed to update log" }
  }
})

// ──────────────────────────────────────────────────────
// History & Dashboard data
// ──────────────────────────────────────────────────────

export async function getMessageLogs() {
  try {
    const logs = await prisma.messageLog.findMany({
      include: { member: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    })
    return { success: true, data: logs }
  } catch {
    return { success: false, error: "Failed to fetch logs" }
  }
}

export async function getWhatsAppDashboard() {
  try {
    const today = new Date()
    const todayStart = new Date(today.setHours(0, 0, 0, 0))

    const [sentToday, scheduled, expiringMembers, upcomingBirthdays] = await Promise.all([
      prisma.messageLog.count({
        where: { status: "SENT", createdAt: { gte: todayStart } }
      }),
      prisma.messageLog.count({ where: { status: "PREPARED" } }),
      prisma.member.findMany({
        where: {
          membershipExpiry: {
            gte: today,
            lte: new Date(Date.now() + 7 * 86_400_000)
          },
          status: "ACTIVE"
        },
        orderBy: { membershipExpiry: "asc" },
        take: 5
      }),
      prisma.member.findMany({
        where: { dateOfBirth: { not: null } },
        orderBy: { dateOfBirth: "asc" },
        take: 5
      }),
    ])

    return {
      success: true,
      data: { sentToday, scheduled, expiringMembers, upcomingBirthdays }
    }
  } catch {
    return { success: false, error: "Failed to fetch dashboard" }
  }
}

export const seedDefaultTemplates = withActionGuard(async () => {
  const types = ["WELCOME", "RENEWAL", "PAYMENT", "BIRTHDAY", "CUSTOM"]
  const SUBJECTS: Record<string, string> = {
    WELCOME: "Welcome to the Gym",
    RENEWAL: "Membership Renewal Reminder",
    PAYMENT: "Payment Reminder",
    BIRTHDAY: "Happy Birthday!",
    CUSTOM: "Custom Message",
  }
  try {
    for (const type of types) {
      const exists = await prisma.messageTemplate.findFirst({ where: { type } })
      if (!exists) {
        await prisma.messageTemplate.create({
          data: {
            name: SUBJECTS[type],
            type,
            subject: SUBJECTS[type],
            body: DEFAULT_TEMPLATES[type],
          }
        })
      }
    }
    revalidatePath("/whatsapp")
    return { success: true }
  } catch {
    return { success: false, error: "Failed to seed templates" }
  }
})
