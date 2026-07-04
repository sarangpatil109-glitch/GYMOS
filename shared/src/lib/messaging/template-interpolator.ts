// ─────────────────────────────────────────────────────────────────────────────
// Template Interpolator
//
// Replaces {{tokens}} in a template body with real member values.
// Keeps this logic in ONE place so every provider benefits automatically.
// ─────────────────────────────────────────────────────────────────────────────

export interface TemplateVars {
  name?: string
  phone?: string
  plan?: string
  expiry?: string
  amount?: string
  gymName?: string
  days?: string
}

export function interpolate(template: string, vars: TemplateVars): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return (vars as Record<string, string>)[key] ?? `{{${key}}}`
  })
}

/** Built-in default bodies — overridable via the DB templates table. */
export const DEFAULT_TEMPLATES: Record<string, string> = {
  WELCOME: `Hello {{name}} 👋\n\nWelcome to {{gymName}}! 🏋️\n\nYour membership is now active.\nPlan: {{plan}}\n\nWe're glad to have you with us!\n\nFor any queries, please contact us anytime.\n\nThank you! 💪`,
  RENEWAL: `Hello {{name}},\n\nYour membership at {{gymName}} expires in {{days}} days (on {{expiry}}).\n\nPlan: {{plan}}\n\nRenew now to continue your fitness journey without interruption! 💪\n\nVisit us today or reply to this message.\n\nThank you!`,
  PAYMENT: `Hello {{name}},\n\nYour membership payment of ₹{{amount}} is pending at {{gymName}}.\n\nPlan: {{plan}}\n\nPlease visit the gym to clear your dues.\n\nThank you!`,
  BIRTHDAY: `🎂 Happy Birthday {{name}}! 🎉\n\nWishing you a wonderful day filled with joy!\n\nAs a special birthday gift, visit {{gymName}} today for a complimentary session on us! 🎁\n\nHave a fantastic birthday! 🥳`,
  CUSTOM: `Hello {{name}},\n\n`,
}
