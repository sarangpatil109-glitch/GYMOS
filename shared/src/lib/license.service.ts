// ─────────────────────────────────────────────────────────────────────────────
// LicenseService — Architecture ready for future online verification.
// ─────────────────────────────────────────────────────────────────────────────

import prisma from "@shared/lib/prisma"

export type LicenseStatus = "DEMO" | "TRIAL" | "ACTIVATED" | "EXPIRED" | "BLOCKED"

export interface LicenseInfo {
  status: LicenseStatus
  licenseKey: string
  activationDate: Date | null
  expiryDate: Date | null
  currentVersion: string
  gymName: string
  customerName: string
  licenseType: string
}

class LicenseService {
  /** Retrieve stored license info. */
  async getLicense(): Promise<LicenseInfo> {
    let row = await prisma.license.findUnique({ where: { id: "SINGLETON" } })

    if (!row) {
      try {
        row = await prisma.license.upsert({
          where: { id: "SINGLETON" },
          update: {},
          create: {
            id: "SINGLETON",
            status: "DEMO",
            currentVersion: "1.0.0",
            licenseType: "LIFETIME",
            customerName: "",
          },
        })
      } catch {
        // Lost a create race against a concurrent request — the row now exists.
        row = await prisma.license.findUniqueOrThrow({ where: { id: "SINGLETON" } })
      }
    }

    return {
      status: row.status as LicenseStatus,
      licenseKey: row.licenseKey,
      activationDate: row.activationDate,
      expiryDate: row.expiryDate,
      currentVersion: row.currentVersion,
      gymName: row.gymName,
      customerName: row.customerName,
      licenseType: row.licenseType,
    }
  }

  /** Validate current license state (V2 will ping server here) */
  async validate(): Promise<boolean> {
    const info = await this.getLicense()
    
    // In V1, we just check if it's ACTIVATED.
    if (info.status === "ACTIVATED") {
      return true
    }
    
    return false
  }

  /** Get Current Status directly */
  async getStatus(): Promise<LicenseStatus> {
    const info = await this.getLicense()
    return info.status
  }

  /** Check if a feature is available in the current license tier */
  async checkFeatures(featureName: string): Promise<boolean> {
    const info = await this.getLicense()
    
    // If not activated, features are locked (handled by DemoService)
    if (info.status !== "ACTIVATED") {
      return false
    }

    // In V1, all features are unlocked if activated.
    // In V2, we will check info.licenseType and match featureName against a map.
    return true
  }

  /** Activate with a license key */
  async activate(key: string): Promise<{ success: boolean; message: string }> {
    const trimmedKey = (key || "").trim().toUpperCase()

    if (!/^GYMOS-\d{4}-[A-Z0-9]{8}$/.test(trimmedKey)) {
      return { success: false, message: "Invalid license key format. Expected GYMOS-YYYY-XXXXXXXX." }
    }

    key = trimmedKey

    await prisma.license.upsert({
      where: { id: "SINGLETON" },
      update: {
        licenseKey: key,
        status: "ACTIVATED",
        activationDate: new Date(),
        expiryDate: null, 
      },
      create: {
        id: "SINGLETON",
        licenseKey: key,
        status: "ACTIVATED",
        activationDate: new Date(),
        currentVersion: "1.0.0",
      }
    })

    return { success: true, message: "GymOS activated successfully!" }
  }

  /** Deactivate current license */
  async deactivate(): Promise<void> {
    await prisma.license.update({
      where: { id: "SINGLETON" },
      data: {
        status: "DEMO",
        licenseKey: "",
        activationDate: null,
        expiryDate: null,
      }
    })
  }

  /** V1 — is demo mode forced by the license? */
  async isDemoLicense(): Promise<boolean> {
    const info = await this.getLicense()
    return info.status !== "ACTIVATED"
  }
}

export const licenseService = new LicenseService()
