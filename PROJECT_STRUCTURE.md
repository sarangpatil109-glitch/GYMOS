# Project Structure

GymOS is a single Next.js App Router project that serves two independent applications from two route groups, plus a set of shared services and UI primitives.

```
src/
├── app/
│   ├── (site)/                  # Customer-facing gym management app (root layout with its own <html>)
│   │   ├── layout.tsx           # Sidebar + top navbar + demo-mode provider, fetches live gym config
│   │   ├── page.tsx             # Dashboard (server component) → dashboard-client.tsx
│   │   ├── members/             # Members list, [id] profile, CSV import/export
│   │   ├── attendance/          # Today's check-ins, per-member history
│   │   ├── payments/            # Collect payment, receipts, refunds
│   │   ├── reports/             # Trends, summary cards, CSV/Excel/PDF export
│   │   ├── whatsapp/            # Deep-link messaging, templates, message history
│   │   ├── settings/            # Gym profile, staff, backup/restore, license
│   │   ├── loading.tsx / error.tsx / not-found.tsx   # Per-route-group fallbacks
│   │   └── */loading.tsx        # Per-page skeleton loaders
│   │
│   ├── admin/                   # Internal, owner-only SaaS admin panel (separate root layout)
│   │   ├── layout.tsx           # Minimal shell (no sidebar) — wraps login + dashboard
│   │   ├── login/page.tsx       # Password login, outside the auth guard
│   │   └── (dashboard)/         # Everything behind the admin session cookie
│   │       ├── layout.tsx       # Server-side auth check + admin sidebar/navbar
│   │       ├── page.tsx         # SaaS dashboard (customer/ZIP counts)
│   │       ├── customers/       # Customer CRM: view/edit/generate/email/deactivate/delete
│   │       ├── create-gym/      # 4-step white-label wizard
│   │       ├── licenses/        # Read-only license registry
│   │       ├── downloads/       # Generated ZIP history, regenerate/delete
│   │       ├── email/           # Installation email composer + live preview
│   │       └── settings/        # Vendor-level defaults (business name, demo price, etc.)
│   │
│   ├── actions/                 # Server Actions ("use server") — one file per domain
│   │   ├── members.ts / payments.ts / attendance.ts / reports.ts / whatsapp.ts / settings.ts
│   │   ├── dashboard.ts         # Aggregates live dashboard + notification data
│   │   └── admin.ts             # Admin auth, license generation, ZIP generation, email sending
│   │
│   ├── api/
│   │   ├── upload/route.ts              # Validated image upload (logo/favicon), MIME + size checked
│   │   ├── download/[id]/route.ts       # Token-gated ZIP download for customers (from email links)
│   │   └── backup/[filename]/route.ts   # Streams a JSON backup file for download
│   │
│   ├── global-not-found.tsx     # App-wide 404 for URLs that don't match either route group
│   └── globals.css              # Design tokens, Tailwind theme, premium UI polish utilities
│
├── components/
│   ├── ui/                      # Design-system primitives (button, table, dialog, sidebar, ...)
│   ├── dashboard/                # Dashboard widgets — all receive real data as props, no mock data
│   ├── members/ payments/ attendance/ reports/ whatsapp/ settings/   # Feature components
│   ├── app-sidebar.tsx / top-navbar.tsx      # Customer app chrome
│   └── demo-mode-dialog.tsx / action-guard.tsx  # Demo/license gating UI
│
├── lib/
│   ├── prisma.ts                # Prisma client singleton (better-sqlite3 driver adapter)
│   ├── config-service.ts        # Cached accessor for the live GymSetting row
│   ├── config.ts                # Legacy static config.json reader (kept for the WhatsApp interpolator's defaults)
│   ├── demo.service.ts / license.service.ts   # Demo-mode + license business logic
│   ├── backup.service.ts        # JSON backup create/restore
│   ├── white-label.service.ts   # Copies the project, injects config/logo/license, zips it
│   ├── admin-auth.ts            # HMAC-signed admin session cookies (Edge + Node compatible)
│   ├── download-token.ts        # HMAC-signed, per-ZIP customer download tokens
│   ├── password.ts              # scrypt password hashing for Staff accounts
│   ├── email.service.ts         # Nodemailer wrapper with Ethereal dev fallback
│   ├── messaging/                # WhatsApp deep-link provider + template interpolation
│   └── validations/              # Zod schemas shared by forms and server actions
│
├── providers/demo-provider.tsx  # React context exposing isDemoMode / withGuard() / showActivationPopup()
├── middleware.ts                # Edge middleware: guards /admin/** and /uploads/software/**
└── hooks/use-mobile.ts          # useSyncExternalStore-based responsive breakpoint hook

prisma/
├── schema.prisma                # All models (Member, Payment, Attendance, CustomerGym, License, ...)
└── seed.ts                      # Idempotent demo-data seeder (npm run db:seed)
```

## Key architectural decisions

- **Two root layouts, one app.** `(site)` and `admin` are separate route groups, each with its own `<html>`/`<body>` — this is why `layout.tsx` appears at both `src/app/(site)/layout.tsx` and `src/app/admin/layout.tsx` rather than a single shared root layout.
- **Server Actions over REST.** All mutations (`createMember`, `collectPayment`, `generateGymSoftware`, ...) are Server Actions, not API routes. The three files under `app/api/` exist only where a route handler is required: file streaming/downloads and file uploads.
- **Demo Mode is enforced at the point of mutation**, not just in the UI. `useDemo().withGuard(fn)` wraps client handlers, but every server action that changes billing-relevant data should be treated as the source of truth if you extend this app — the demo gate is a UX courtesy, not a security boundary for the customer app (which has no login system at all; it's designed for single-tenant, self-hosted use).
- **The Admin Panel is the only part of the app with real authentication** (signed cookies via `admin-auth.ts`), because it's the one surface handling another business's provisioning and billing data across every generated customer.
- **White-labeling is a real file operation**, not templating: `white-label.service.ts` copies `src/`, `prisma/`, and `public/` (minus `public/uploads`) into a ZIP, replacing the logo and injecting a fresh `config.json` / `license.json` / `.env.example` per customer.
