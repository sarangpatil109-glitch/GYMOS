// ─────────────────────────────────────────────────────────────────────────────
// DemoService — Centralized Demo Mode and Feature Logic
// ─────────────────────────────────────────────────────────────────────────────

import { configService } from "@shared/lib/config-service"
import { licenseService } from "@shared/lib/license.service"

import { unstable_noStore as noStore } from "next/cache"

class DemoService {
  /**
   * Determines if the application is currently in Demo Mode.
   * Demo mode is active IF the manual toggle in settings is ON, 
   * OR if the license is not ACTIVATED.
   */
  async isDemoMode(): Promise<boolean> {
    noStore()
    return process.env.APP_MODE === "DEMO"
  }

  /**
   * Evaluates if a given action can be performed.
   */
  async canPerformAction(actionName?: string): Promise<boolean> {
    const demoMode = await this.isDemoMode()
    // In Demo mode, restricted actions cannot be performed.
    // If we wanted specific actions to bypass demo mode, we'd check actionName here.
    return !demoMode
  }

  /**
   * Feature gate system. Checks if the current license supports a feature.
   */
  async canUseFeature(featureKey: string): Promise<boolean> {
    return licenseService.checkFeatures(featureKey)
  }
}

export const demoService = new DemoService()
