// ─────────────────────────────────────────────────────────────────────────────
// GymOS Messaging Provider Architecture
//
// This is the single interface every messaging provider must implement.
// The UI layer NEVER calls a provider directly — it always goes through
// MessagingService, which delegates to the currently-configured provider.
//
// Adding a new channel (SMS, Email, Official WhatsApp API) only requires:
//   1. Implementing MessageProvider below
//   2. Registering it in MessagingService.setProvider()
// ─────────────────────────────────────────────────────────────────────────────

export interface SendMessageOptions {
  to: string       // phone number or recipient identifier
  body: string     // final interpolated message body
  memberId: string
  templateType: string
}

export interface MessageResult {
  success: boolean
  messageId?: string   // provider-assigned ID when available
  deepLink?: string    // WhatsApp deep-link (v1)
  error?: string
}

/** Every provider must implement this contract. */
export interface MessageProvider {
  name: string
  send(opts: SendMessageOptions): Promise<MessageResult>
}
