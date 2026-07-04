export const DEMO_MODE_RESTRICTED = "DEMO_MODE_RESTRICTED"

type ServerAction<Args extends any[], Return> = (...args: Args) => Promise<{ success: boolean, error?: string } & Return>

export function withActionGuard<Args extends any[], Return>(
  action: ServerAction<Args, Return>
): ServerAction<Args, Return> {
  return async (...args: Args) => {
    // Determine if we are in demo mode from environment variable
    if (process.env.APP_MODE === "DEMO" && process.env.IS_MASTER_APP !== "true") {
      // Forcefully prevent action execution
      return { success: false, error: DEMO_MODE_RESTRICTED } as any
    }
    return action(...args)
  }
}
