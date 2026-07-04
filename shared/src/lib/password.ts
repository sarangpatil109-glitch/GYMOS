// ─────────────────────────────────────────────────────────────────────────────
// password — scrypt-based password hashing for locally-stored credentials
// (Staff accounts). Node-only; do not import from Edge middleware.
// ─────────────────────────────────────────────────────────────────────────────

import { randomBytes, scryptSync, timingSafeEqual } from "crypto"

const KEY_LENGTH = 64

export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex")
  const derivedKey = scryptSync(plain, salt, KEY_LENGTH)
  return `${salt}:${derivedKey.toString("hex")}`
}

export function verifyPassword(plain: string, stored: string): boolean {
  const [salt, hash] = stored.split(":")
  if (!salt || !hash) return false

  const derivedKey = scryptSync(plain, salt, KEY_LENGTH)
  const storedKey = Buffer.from(hash, "hex")
  if (derivedKey.length !== storedKey.length) return false

  return timingSafeEqual(derivedKey, storedKey)
}
