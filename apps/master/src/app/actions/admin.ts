"use server"

import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import fs from "fs/promises"
import path from "path"
import prisma from "@shared/lib/prisma"
import { whiteLabelService, type GenerateZipInput } from "@/lib/white-label.service"
import { sendInstallationEmail } from "@/lib/email.service"
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "@/lib/admin-auth"
import { createDownloadToken } from "@/lib/download-token"

// ──────────────────────────────────────────────────────
// Admin authentication
// ──────────────────────────────────────────────────────

export async function adminLogin(email: string, password: string) {
  try {
    if (!verifyAdminCredentials(email, password)) {
      return { success: false, error: "Incorrect email or password." }
    }

    const token = await createAdminSessionToken()
    const cookieStore = await cookies()
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    })

    return { success: true }
  } catch (error: any) {
    console.error("Admin login error:", error)
    return { success: false, error: "Login is not configured. Contact the developer." }
  }
}

export async function adminLogout() {
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_COOKIE_NAME)
  redirect("/admin/login")
}

// ──────────────────────────────────────────────────────
// License Generator
// ──────────────────────────────────────────────────────

function randomLicenseSuffix(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let id = ""
  for (let i = 0; i < 8; i++) id += chars.charAt(Math.floor(Math.random() * chars.length))
  return id
}

/** Generates a unique GYMOS-YYYY-XXXXXXXX license key, guaranteed unused in the DB. */
export async function generateLicenseKey() {
  const year = new Date().getFullYear()

  for (let attempt = 0; attempt < 10; attempt++) {
    const key = `GYMOS-${year}-${randomLicenseSuffix()}`
    const existing = await prisma.customerGym.findUnique({ where: { licenseKey: key } })
    if (!existing) {
      return { success: true, licenseKey: key }
    }
  }

  return { success: false, error: "Could not generate a unique license key. Try again." }
}

// ──────────────────────────────────────────────────────
// Software Generation (White Label Engine + ZIP Generator)
// ──────────────────────────────────────────────────────

function toZipInput(data: any): GenerateZipInput {
  return {
    gymName: data.gymName,
    ownerName: data.ownerName,
    phone: data.phone,
    email: data.email,
    address: data.address,
    website: data.website,
    gstNumber: data.gstNumber,
    logoUrl: data.logoUrl,
    primaryColor: data.primaryColor,
    secondaryColor: data.secondaryColor,
    isDemoMode: data.isDemoMode,
    licenseKey: data.licenseKey,
    version: data.version || "1.0.0",
    currency: data.currency,
    supportWhatsApp: data.supportWhatsApp,
  }
}

export async function generateGymSoftware(data: any) {
  try {
    const gym = await prisma.customerGym.create({
      data: {
        gymName: data.gymName,
        ownerName: data.ownerName,
        phone: data.phone,
        email: data.email,
        address: data.address,
        website: data.website,
        gstNumber: data.gstNumber,
        logoUrl: data.logoUrl,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        licenseKey: data.licenseKey,
        isDemoMode: data.isDemoMode,
        version: data.version || "1.0.0",
        status: "ACTIVE",
      },
    })

    const zipResult = await whiteLabelService.generateZip(toZipInput({ ...data, licenseKey: gym.licenseKey }))

    await prisma.generatedZip.create({
      data: {
        filename: zipResult.filename,
        sizeBytes: zipResult.sizeBytes,
        version: gym.version,
        customerGymId: gym.id,
      },
    })

    revalidatePath("/admin/customers")
    revalidatePath("/admin/downloads")
    revalidatePath("/admin/licenses")
    revalidatePath("/admin")

    return { success: true, gymId: gym.id }
  } catch (error: any) {
    console.error("Failed to generate software:", error)
    if (error.code === "P2002") {
      return { success: false, error: "A customer with this email already exists." }
    }
    return { success: false, error: error.message || "Failed to generate software" }
  }
}

/** Regenerates a ZIP for an existing customer using their stored configuration. */
export async function regenerateZip(gymId: string) {
  try {
    const gym = await prisma.customerGym.findUnique({ where: { id: gymId } })
    if (!gym) return { success: false, error: "Customer not found" }

    const zipResult = await whiteLabelService.generateZip(toZipInput(gym))

    await prisma.generatedZip.create({
      data: {
        filename: zipResult.filename,
        sizeBytes: zipResult.sizeBytes,
        version: gym.version,
        customerGymId: gym.id,
      },
    })

    revalidatePath("/admin/customers")
    revalidatePath("/admin/downloads")

    return { success: true }
  } catch (error: any) {
    console.error("Failed to regenerate software:", error)
    return { success: false, error: error.message || "Failed to regenerate software" }
  }
}

export async function deleteZip(zipId: string) {
  try {
    const zip = await prisma.generatedZip.findUnique({ where: { id: zipId } })
    if (!zip) return { success: false, error: "ZIP not found" }

    const filePath = path.join(process.cwd(), "public", "uploads", "software", zip.filename)
    await fs.unlink(filePath).catch(() => {})

    await prisma.generatedZip.delete({ where: { id: zipId } })

    revalidatePath("/admin/downloads")
    revalidatePath("/admin/customers")

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete ZIP" }
  }
}

// ──────────────────────────────────────────────────────
// Customer Management
// ──────────────────────────────────────────────────────

export async function getGym(gymId: string) {
  try {
    const gym = await prisma.customerGym.findUnique({
      where: { id: gymId },
      include: { generatedZips: { orderBy: { createdAt: "desc" } } },
    })
    if (!gym) return { success: false, error: "Customer not found" }
    return { success: true, data: gym }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to load customer" }
  }
}

export async function updateGym(gymId: string, data: any) {
  try {
    await prisma.customerGym.update({
      where: { id: gymId },
      data: {
        gymName: data.gymName,
        ownerName: data.ownerName,
        phone: data.phone,
        email: data.email,
        address: data.address,
        website: data.website,
        gstNumber: data.gstNumber,
        logoUrl: data.logoUrl,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        isDemoMode: data.isDemoMode,
      },
    })

    revalidatePath("/admin/customers")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update customer" }
  }
}

export async function toggleGymStatus(gymId: string) {
  try {
    const gym = await prisma.customerGym.findUnique({ where: { id: gymId } })
    if (!gym) return { success: false, error: "Customer not found" }

    const nextStatus = gym.status === "ACTIVE" ? "DEACTIVATED" : "ACTIVE"
    await prisma.customerGym.update({ where: { id: gymId }, data: { status: nextStatus } })

    revalidatePath("/admin/customers")
    return { success: true, status: nextStatus }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update status" }
  }
}

export async function deleteGym(gymId: string) {
  try {
    const zips = await prisma.generatedZip.findMany({ where: { customerGymId: gymId } })

    await Promise.all(
      zips.map((zip) =>
        fs.unlink(path.join(process.cwd(), "public", "uploads", "software", zip.filename)).catch(() => {})
      )
    )

    await prisma.customerGym.delete({ where: { id: gymId } })

    revalidatePath("/admin/customers")
    revalidatePath("/admin/downloads")
    revalidatePath("/admin/licenses")
    revalidatePath("/admin")

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete customer" }
  }
}

// ──────────────────────────────────────────────────────
// Email Center
// ──────────────────────────────────────────────────────

export async function listCustomersForEmail() {
  try {
    const customers = await prisma.customerGym.findMany({
      orderBy: { createdAt: "desc" },
      include: { generatedZips: { orderBy: { createdAt: "desc" }, take: 1 } },
    })
    return { success: true, data: customers }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to load customers" }
  }
}

// ──────────────────────────────────────────────────────
// Admin Settings
// ──────────────────────────────────────────────────────

export async function saveAdminSettings(data: {
  businessName: string
  supportEmail: string
  supportWhatsApp: string
  currency: string
  demoPrice: number
  defaultTheme: string
}) {
  try {
    await prisma.adminSetting.upsert({
      where: { id: "SINGLETON" },
      update: data,
      create: { id: "SINGLETON", ...data },
    })

    revalidatePath("/admin/settings")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to save settings" }
  }
}

export async function sendCustomerEmail(gymId: string, notes?: string) {
  try {
    const gym = await prisma.customerGym.findUnique({
      where: { id: gymId },
      include: { generatedZips: { orderBy: { createdAt: "desc" }, take: 1 } },
    })
    if (!gym) return { success: false, error: "Customer not found" }
    if (gym.generatedZips.length === 0) {
      return { success: false, error: "Generate the software ZIP before sending an email." }
    }

    const zip = gym.generatedZips[0]
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    const downloadToken = await createDownloadToken(zip.id)
    const downloadUrl = `${baseUrl}/api/download/${zip.id}?token=${downloadToken}`

    const result = await sendInstallationEmail({
      to: gym.email,
      ownerName: gym.ownerName,
      gymName: gym.gymName,
      licenseKey: gym.licenseKey,
      version: gym.version,
      downloadUrl,
      notes,
    })

    return { success: true, previewUrl: result.previewUrl, isTest: result.isTest }
  } catch (error: any) {
    console.error("Failed to send installation email:", error)
    return { success: false, error: error.message || "Failed to send email" }
  }
}
