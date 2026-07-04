# GymOS

**Version 1.0.0**

A complete gym management platform built with Next.js, Prisma, and SQLite — plus a white-label SaaS engine that lets a software vendor generate, license, and ship a fully rebranded copy of GymOS to each gym customer.

GymOS ships as two applications in one codebase:

- **The customer app** (`/`) — the actual gym management software: members, attendance, payments, reports, WhatsApp automation, and settings. This is what a gym owner uses day to day.
- **The admin panel** (`/admin`) — an internal, password-protected panel for the software vendor to onboard new gym customers, generate a white-labeled build for them, issue a license key, email them the install package, and manage the resulting downloads.

## Feature Overview

| Module | What it does |
|---|---|
| Dashboard | Live stats (revenue, members, attendance, pending payments), expiring memberships, recent activity feed, notifications |
| Members | Add/edit/delete, CSV import & export, search, sortable & paginated table, per-member profile with payment + attendance history |
| Attendance | Search-to-check-in/out flow, today's visitor list, live attendance rate |
| Payments | Collect payments, auto-generated receipts, refunds, membership renewal, CSV export |
| Reports | Revenue/attendance/member-growth trends, payment method breakdown, CSV/Excel export, print-to-PDF |
| WhatsApp | Deep-link based messaging with templates, message history, quick-send dashboard cards |
| Settings | Gym profile & branding, staff accounts (hashed passwords), notification preferences, JSON backup & restore, license activation |
| Demo Mode | Every mutating action is gated behind an activation popup until a valid license key is entered |
| Admin Panel | Owner-only login, customer CRM, multi-step "Create Gym" wizard, license generation, white-label ZIP generator, download center, email center |

See [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for a tour of the codebase and [INSTALLATION.md](./INSTALLATION.md) for setup instructions.

## Quick Start

```bash
npm install                # also runs `prisma generate` via postinstall
npm run db:push            # create the SQLite schema
npm run db:seed            # optional — populate demo data
npm run dev                # http://localhost:3000
```

To reach the admin panel, visit `/admin/login` using the `ADMIN_PASSWORD` from your `.env` file (see [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)).

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Actions, Turbopack)
- **Database:** SQLite via Prisma ORM 7 (`@prisma/adapter-better-sqlite3`)
- **UI:** Tailwind CSS v4, Base UI primitives, shadcn-style component layer, Framer Motion, Recharts
- **Forms & validation:** react-hook-form + Zod
- **Email:** Nodemailer (falls back to an Ethereal test inbox when no SMTP is configured)
- **Auth:** Signed, HMAC-based session cookies for the admin panel (no third-party auth provider)

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Start the production server (after `build`) |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Sync the Prisma schema to the SQLite database |
| `npm run db:seed` | Seed demo data (skips if members already exist) |
| `npm run db:studio` | Open Prisma Studio |

## License

Proprietary — see your license agreement with the software vendor. The in-app "License System" (Settings → License System) controls feature access for each deployed instance.
