// ─────────────────────────────────────────────────────────────────────────────
// MessagingService — the single façade the rest of GymOS uses.
//
// Usage:
//   import { messagingService } from "@shared/lib/messaging/messaging.service"
//   const result = await messagingService.send({ to, body, memberId, templateType })
//
// To swap providers at runtime (e.g., from deep-link to official API):
//   messagingService.setProvider(new WhatsAppApiProvider())
// ─────────────────────────────────────────────────────────────────────────────

import { MessageProvider, SendMessageOptions, MessageResult } from "./provider.interface"
import { WhatsAppDeepLinkProvider } from "./whatsapp-deeplink.provider"

class MessagingService {
  private provider: MessageProvider

  constructor(defaultProvider: MessageProvider) {
    this.provider = defaultProvider
  }

  /** Swap providers without touching any UI code. */
  setProvider(provider: MessageProvider) {
    this.provider = provider
  }

  get providerName() {
    return this.provider.name
  }

  async send(opts: SendMessageOptions): Promise<MessageResult> {
    return this.provider.send(opts)
  }
}

// Singleton — V1 ships with the free deep-link provider.
export const messagingService = new MessagingService(
  new WhatsAppDeepLinkProvider()
)
