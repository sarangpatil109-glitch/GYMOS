// ─────────────────────────────────────────────────────────────────────────────
// ConfigService — the single source of truth for all runtime configuration.
//
// Every module must call this service instead of reading config files directly.
// On first access it seeds the GymSetting singleton row from config.json so the
// two sources stay in sync until the user edits Settings via the UI.
// ─────────────────────────────────────────────────────────────────────────────

import prisma from "@shared/lib/prisma"

export type AppConfig = {
  // Gym
  gymName: string
  ownerName: string
  phone: string
  email: string
  address: string
  website: string
  gstNumber: string
  logo: string
  favicon: string
  // Branding
  primaryColor: string
  sidebarStyle: string
  // App
  currency: string
  currencySymbol: string
  dateFormat: string
  timeFormat: string
  timezone: string
  language: string
  // Notifications
  membershipReminderEnabled: boolean
  birthdayReminderEnabled: boolean
  paymentReminderEnabled: boolean
  reminderDays: number
  // WhatsApp
  whatsappNumber: string
  whatsappCountryCode: string
  messageSignature: string
  // Demo
  isDemoMode: boolean
  // Activation
  activationOfferTitle: string
  activationPrice: number
  activationCurrency: string
  activationPriceSuffix: string
  activationSupportWhatsApp: string
  activationBenefits: string[]
}

class ConfigService {
  private cache: AppConfig | null = null

  /** Returns the singleton settings row, creating it if necessary. */
  async getSettings(): Promise<AppConfig> {
    if (this.cache) return this.cache

    let row = await prisma.gymSetting.findUnique({ where: { id: "SINGLETON" } })

    // Activation copy lives in config.json, not the GymSetting table — that
    // table only stores fields the Settings UI can edit.
    type ActivationFields = Pick<
      AppConfig,
      | "activationOfferTitle"
      | "activationPrice"
      | "activationCurrency"
      | "activationPriceSuffix"
      | "activationSupportWhatsApp"
      | "activationBenefits"
    >
    let activation: ActivationFields = {
      activationOfferTitle: "Launch Offer",
      activationPrice: 999,
      activationCurrency: "₹",
      activationPriceSuffix: "One-Time Payment",
      activationSupportWhatsApp: "",
      activationBenefits: [],
    }
    let bootstrapSeed: Partial<AppConfig> = {}

    try {
      // `@root/*` resolves to the consuming app's own root (master/ or
      // customer-template/), not shared/ — each app has its own config.json.
      const rawConfig = await import("@root/config.json").then((m) => m.default)
      bootstrapSeed = {
        gymName: rawConfig.gymName,
        ownerName: rawConfig.ownerName,
        phone: rawConfig.phone,
        email: rawConfig.email,
        address: rawConfig.address,
        isDemoMode: rawConfig.isDemoMode ?? true,
      }
      activation = {
        activationOfferTitle: rawConfig.activation?.offerTitle ?? activation.activationOfferTitle,
        activationPrice: rawConfig.activation?.price ?? activation.activationPrice,
        activationCurrency: rawConfig.activation?.currency ?? activation.activationCurrency,
        activationPriceSuffix: rawConfig.activation?.priceSuffix ?? activation.activationPriceSuffix,
        activationSupportWhatsApp: rawConfig.activation?.supportWhatsApp ?? activation.activationSupportWhatsApp,
        activationBenefits: rawConfig.activation?.benefits ?? activation.activationBenefits,
      }
    } catch { /* config.json optional */ }

    if (!row) {
      try {
        row = await prisma.gymSetting.upsert({
          where: { id: "SINGLETON" },
          update: {},
          create: { id: "SINGLETON", ...bootstrapSeed },
        })
      } catch {
        // Lost a create race against a concurrent request — the row now exists.
        row = await prisma.gymSetting.findUniqueOrThrow({ where: { id: "SINGLETON" } })
      }
    }

    this.cache = { ...row, ...activation }
    return this.cache
  }

  /** Call after a successful save to invalidate the in-process cache. */
  invalidate() {
    this.cache = null
  }
}

// Singleton — one instance per Node.js process
declare const globalThis: { configService?: ConfigService } & typeof global
const configService = globalThis.configService ?? new ConfigService()
if (process.env.NODE_ENV !== "production") globalThis.configService = configService

export { configService }
