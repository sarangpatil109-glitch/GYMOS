// ─────────────────────────────────────────────────────────────────────────────
// WhatsApp Deep-Link Provider  (Version 1 — No Paid API Required)
//
// Strategy:
//   • Interpolate the message body.
//   • Generate a wa.me deep-link so the staff member can tap "Open WhatsApp"
//     and the message is pre-filled, ready to send with a single tap.
//   • Logs the outbound message as PREPARED so the history table stays accurate.
//   • When the Official WhatsApp Business API is available, swap this file for
//     a new provider that calls the actual API endpoint — zero UI changes needed.
// ─────────────────────────────────────────────────────────────────────────────

import { MessageProvider, SendMessageOptions, MessageResult } from "./provider.interface"

export class WhatsAppDeepLinkProvider implements MessageProvider {
  name = "WHATSAPP_DEEPLINK"

  async send(opts: SendMessageOptions): Promise<MessageResult> {
    try {
      const phone = opts.to.replace(/[^0-9]/g, "")  // strip formatting
      const encoded = encodeURIComponent(opts.body)
      const deepLink = `https://wa.me/${phone}?text=${encoded}`
      
      return { success: true, deepLink }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }
}
