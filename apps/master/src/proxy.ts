// ─────────────────────────────────────────────────────────────────────────────
// middleware.ts — Next.js Edge Middleware for GymOS
//
// Responsibilities:
// 1. Protect the internal /admin panel — only the software owner may access it.
// 2. Protect generated white-label ZIP downloads (/uploads/software/**) — these
//    contain a customer's config, license key, and branding, so they must not
//    be servable to anyone who merely guesses/finds the URL.
// 3. (Future) redirect activated customers away from the activation page.
//    In V1, the customer-facing demo guard is handled client-side via the
//    DemoProvider / ActionGuard.
// ─────────────────────────────────────────────────────────────────────────────

import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isAdminRoute = pathname.startsWith("/admin") && pathname !== "/admin/login"
  const isGeneratedZip = pathname.startsWith("/uploads/software/")

  if (isAdminRoute || isGeneratedZip) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value
    const isAuthed = await verifyAdminSessionToken(token)

    if (!isAuthed) {
      if (isGeneratedZip) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      }
      const loginUrl = new URL("/admin/login", request.url)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  // Run middleware on all app routes except static assets and API, but do
  // include /uploads/software/** (generated ZIPs) so it can be gated above.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|logo.svg|uploads/(?!software/)).*)",
  ],
}
