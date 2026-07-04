// ─────────────────────────────────────────────────────────────────────────────
// admin-auth — signed session tokens for the internal Admin Panel.
//
// Uses Web Crypto (crypto.subtle) instead of Node's `crypto` module so the
// same code runs in both the Edge middleware runtime and Node server actions.
// ─────────────────────────────────────────────────────────────────────────────

export const ADMIN_COOKIE_NAME = "gymos_admin_session"
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET environment variable is not set")
  }
  return secret
}

async function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  )
}

function toBase64Url(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let str = ""
  for (const b of arr) str += String.fromCharCode(b)
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromBase64Url(b64url: string): Uint8Array<ArrayBuffer> {
  const padded = b64url + "=".repeat((4 - (b64url.length % 4)) % 4)
  const b64 = padded.replace(/-/g, "+").replace(/_/g, "/")
  const str = atob(b64)
  const arr = new Uint8Array(new ArrayBuffer(str.length))
  for (let i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i)
  return arr
}

/** Checks plaintext credentials against ADMIN_EMAIL and ADMIN_PASSWORD. */
export function verifyAdminCredentials(email: string, password: string): boolean {
  const expectedEmail = process.env.ADMIN_EMAIL || "psbhaukaal@gmail.com"
  const expectedPassword = process.env.ADMIN_PASSWORD || "India@11"
  return email === expectedEmail && password === expectedPassword
}

/** Creates a signed, expiring session token for the admin cookie. */
export async function createAdminSessionToken(): Promise<string> {
  const payload = JSON.stringify({ role: "admin", exp: Date.now() + SESSION_TTL_MS })
  const payloadB64 = toBase64Url(encoder.encode(payload))
  const key = await getKey()
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64))
  return `${payloadB64}.${toBase64Url(sig)}`
}

/** Verifies a session token's signature and expiry. */
export async function verifyAdminSessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token) return false
  const [payloadB64, sigB64] = token.split(".")
  if (!payloadB64 || !sigB64) return false

  try {
    const key = await getKey()
    const valid = await crypto.subtle.verify("HMAC", key, fromBase64Url(sigB64), encoder.encode(payloadB64))
    if (!valid) return false

    const payload = JSON.parse(decoder.decode(fromBase64Url(payloadB64)))
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return false
    return payload.role === "admin"
  } catch {
    return false
  }
}
