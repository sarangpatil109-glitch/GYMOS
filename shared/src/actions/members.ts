"use server"

import { revalidatePath } from "next/cache"
import prisma from "@shared/lib/prisma"
import { memberFormSchema, MemberFormValues } from "@shared/lib/validations/member"
import { withActionGuard } from "@shared/lib/action-guard"

/** Empty-string emails must become `null` — the DB unique index would otherwise
 *  reject every member after the first one submitted without an email. */
function normalizeMemberInput(data: MemberFormValues) {
  return {
    ...data,
    email: data.email && data.email.trim() !== "" ? data.email.trim() : null,
  }
}

export const createMember = withActionGuard(async (data: MemberFormValues) => {
  const parsed = memberFormSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid member data" }
  }

  try {
    const member = await prisma.member.create({
      data: normalizeMemberInput(parsed.data),
    })
    revalidatePath("/members")
    revalidatePath("/")
    return { success: true, data: member }
  } catch (error: any) {
    console.error("Failed to create member:", error)
    if (error.code === "P2002") {
      return { success: false, error: "A member with this email already exists." }
    }
    return { success: false, error: "Failed to create member" }
  }
})

export const updateMember = withActionGuard(async (id: string, data: MemberFormValues) => {
  const parsed = memberFormSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid member data" }
  }

  try {
    const member = await prisma.member.update({
      where: { id },
      data: normalizeMemberInput(parsed.data),
    })
    revalidatePath("/members")
    revalidatePath(`/members/${id}`)
    return { success: true, data: member }
  } catch (error: any) {
    console.error("Failed to update member:", error)
    if (error.code === "P2002") {
      return { success: false, error: "A member with this email already exists." }
    }
    return { success: false, error: "Failed to update member" }
  }
})

export async function getMembers() {
  try {
    const members = await prisma.member.findMany({
      orderBy: {
        createdAt: "desc"
      }
    })
    return { success: true, data: members }
  } catch (error) {
    console.error("Failed to fetch members:", error)
    return { success: false, error: "Failed to fetch members" }
  }
}

export const deleteMember = withActionGuard(async (id: string) => {
  if (!id) return { success: false, error: "Missing member id" }

  try {
    await prisma.member.delete({
      where: { id }
    })
    revalidatePath("/members")
    revalidatePath("/")
    return { success: true }
  } catch (error) {
    console.error("Failed to delete member:", error)
    return { success: false, error: "Failed to delete member" }
  }
})

interface BulkImportRow {
  fullName: string
  phone: string
  email?: string
  membershipPlan: string
  membershipStart: string
  membershipExpiry: string
  amountPaid?: string
}

/** Bulk-imports members from parsed CSV rows. Invalid rows are skipped and reported. */
export const bulkCreateMembers = withActionGuard(async (rows: BulkImportRow[]) => {
  let created = 0
  const errors: string[] = []

  for (const [index, row] of rows.entries()) {
    const start = row.membershipStart ? new Date(row.membershipStart) : new Date()
    const expiry = row.membershipExpiry ? new Date(row.membershipExpiry) : new Date()

    if (isNaN(start.getTime()) || isNaN(expiry.getTime())) {
      errors.push(`Row ${index + 2}: invalid date format (use YYYY-MM-DD)`)
      continue
    }

    const parsed = memberFormSchema.safeParse({
      fullName: row.fullName,
      phone: row.phone,
      email: row.email || "",
      membershipPlan: (row.membershipPlan || "MONTHLY").toUpperCase(),
      membershipStart: start,
      membershipExpiry: expiry,
      amountPaid: row.amountPaid ? Number(row.amountPaid) : 0,
      pendingAmount: 0,
    })

    if (!parsed.success) {
      errors.push(`Row ${index + 2}: ${parsed.error.issues[0]?.message ?? "invalid data"}`)
      continue
    }

    try {
      await prisma.member.create({ data: normalizeMemberInput(parsed.data) })
      created++
    } catch (error: any) {
      errors.push(`Row ${index + 2}: ${error.code === "P2002" ? "duplicate email" : "failed to save"}`)
    }
  }

  revalidatePath("/members")
  revalidatePath("/")

  return { success: true, created, failed: errors.length, errors: errors.slice(0, 10) }
})

export async function getMemberById(id: string) {
  if (!id) return { success: false, error: "Missing member id" }

  try {
    const member = await prisma.member.findUnique({
      where: { id },
      include: { payments: { orderBy: { paymentDate: "desc" } } }
    })
    return { success: true, data: member }
  } catch (error) {
    console.error("Failed to fetch member:", error)
    return { success: false, error: "Failed to fetch member" }
  }
}
