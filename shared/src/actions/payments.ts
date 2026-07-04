"use server"

import { revalidatePath } from "next/cache"
import prisma from "@shared/lib/prisma"
import { paymentFormSchema, PaymentFormValues } from "@shared/lib/validations/payment"
import { addMonths, addYears } from "date-fns"
import { withActionGuard } from "@shared/lib/action-guard"

function generateReceiptNumber() {
  const prefix = "REC"
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `${prefix}-${timestamp}-${random}`
}

export const collectPayment = withActionGuard(async (data: PaymentFormValues) => {
  const parsed = paymentFormSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid payment data" }
  }

  try {
    const member = await prisma.member.findUnique({ where: { id: parsed.data.memberId } })
    if (!member) {
      return { success: false, error: "Member not found" }
    }

    const receiptNumber = generateReceiptNumber()

    const payment = await prisma.payment.create({
      data: {
        receiptNumber,
        memberId: parsed.data.memberId,
        membershipPlan: parsed.data.membershipPlan,
        amount: parsed.data.amount,
        paymentMethod: parsed.data.paymentMethod,
        paymentDate: parsed.data.paymentDate,
        notes: parsed.data.notes,
        status: "PAID"
      },
      include: {
        member: true
      }
    })

    const newPending = Math.max(0, member.pendingAmount - parsed.data.amount)

    await prisma.member.update({
      where: { id: parsed.data.memberId },
      data: {
        amountPaid: { increment: parsed.data.amount },
        pendingAmount: newPending,
        paymentStatus: newPending === 0 ? "PAID" : "PARTIAL",
      }
    })

    revalidatePath("/payments")
    revalidatePath("/members")
    revalidatePath(`/members/${parsed.data.memberId}`)
    revalidatePath("/")

    return { success: true, data: payment }
  } catch (error) {
    console.error("Failed to collect payment:", error)
    return { success: false, error: "Failed to collect payment" }
  }
})

export const refundPayment = withActionGuard(async (paymentId: string) => {
  if (!paymentId) return { success: false, error: "Missing payment id" }

  try {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } })
    if (!payment) return { success: false, error: "Payment not found" }
    if (payment.status === "REFUNDED") return { success: false, error: "Payment already refunded" }

    const member = await prisma.member.findUnique({ where: { id: payment.memberId } })

    await prisma.$transaction([
      prisma.payment.update({ where: { id: paymentId }, data: { status: "REFUNDED" } }),
      ...(member
        ? [
            prisma.member.update({
              where: { id: payment.memberId },
              data: {
                amountPaid: { decrement: payment.amount },
                pendingAmount: member.pendingAmount + payment.amount,
                paymentStatus: "PARTIAL",
              },
            }),
          ]
        : []),
    ])

    revalidatePath("/payments")
    revalidatePath("/members")
    revalidatePath(`/members/${payment.memberId}`)
    revalidatePath("/")

    return { success: true }
  } catch (error) {
    console.error("Failed to refund payment:", error)
    return { success: false, error: "Failed to refund payment" }
  }
})

export async function getPayments() {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        member: true
      },
      orderBy: {
        paymentDate: "desc"
      }
    })
    return { success: true, data: payments }
  } catch (error) {
    console.error("Failed to fetch payments:", error)
    return { success: false, error: "Failed to fetch payments" }
  }
}

const VALID_PLANS = new Set(["MONTHLY", "QUARTERLY", "YEARLY"])

export const renewMembership = withActionGuard(async (memberId: string, plan: string, amount: number, paymentMethod: string) => {
  if (!memberId) return { success: false, error: "Missing member id" }
  if (!VALID_PLANS.has(plan)) return { success: false, error: "Invalid membership plan" }
  if (!Number.isFinite(amount) || amount < 0) return { success: false, error: "Invalid amount" }
  if (!paymentMethod) return { success: false, error: "Payment method is required" }

  try {
    const member = await prisma.member.findUnique({ where: { id: memberId } })
    if (!member) return { success: false, error: "Member not found" }

    // Calculate new expiry
    let newExpiry = new Date(member.membershipExpiry)
    // If currently expired, start from today
    if (newExpiry < new Date()) {
      newExpiry = new Date()
    }

    if (plan === "MONTHLY") newExpiry = addMonths(newExpiry, 1)
    if (plan === "QUARTERLY") newExpiry = addMonths(newExpiry, 3)
    if (plan === "YEARLY") newExpiry = addYears(newExpiry, 1)

    // Update member
    await prisma.member.update({
      where: { id: memberId },
      data: {
        membershipPlan: plan,
        membershipExpiry: newExpiry,
        status: "ACTIVE",
        amountPaid: { increment: amount },
        pendingAmount: 0,
        paymentStatus: "PAID",
      }
    })

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        receiptNumber: generateReceiptNumber(),
        memberId,
        membershipPlan: plan,
        amount,
        paymentMethod,
        status: "PAID",
        notes: "Membership Renewal"
      },
      include: { member: true }
    })

    revalidatePath("/payments")
    revalidatePath("/members")
    revalidatePath(`/members/${memberId}`)
    revalidatePath("/")

    return { success: true, data: payment }
  } catch (error) {
    console.error("Failed to renew membership:", error)
    return { success: false, error: "Failed to renew membership" }
  }
})
