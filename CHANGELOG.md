# Changelog

All notable changes to GymOS are documented here. This project follows [Semantic Versioning](https://semver.org/).

## [1.0.0] — Initial Production Release

First stable release. GymOS ships as a complete gym management application plus a white-label SaaS admin panel for the software vendor.

### Added

- **Gym management app**: Dashboard, Members, Attendance, Payments, Reports, WhatsApp, Settings — all backed by a real SQLite database via Prisma.
- **Admin Panel**: owner-only login, customer CRM, a 4-step "Create Gym" white-label wizard, automatic license key generation, white-label ZIP generation, a downloads center, and an email center for delivering install packages to customers.
- **White-Label Engine**: copies the master project, injects a per-customer `config.json`/`license.json`, replaces the default logo with the customer's uploaded one, and produces a downloadable ZIP with a generated `README.pdf` and installation guide.
- **License System**: format-validated license keys (`GYMOS-YYYY-XXXXXXXX`), demo/activated/expired states, and a Settings UI to activate.
- **Demo Mode**: every mutating action across the app is gated behind an activation popup until a valid license is applied.
- **Security**: hashed Staff passwords (scrypt), MIME/size-validated file uploads, signed admin session cookies, and signed per-download tokens so generated ZIPs aren't servable to anyone who finds the URL.
- **Database seed script** (`npm run db:seed`) for realistic demo data on a fresh install.
- Full documentation set: README, INSTALLATION, ENVIRONMENT_SETUP, PROJECT_STRUCTURE, CHANGELOG.

### Fixed (pre-release hardening)

These were found and corrected during the final production-readiness pass:

- **Dashboard was showing entirely fake, hardcoded data** (stat cards, "expiring soon" list, recent activity, notifications) regardless of what was actually in the database. All four widgets now read live data.
- **Gym name/logo/owner shown in the sidebar, top navbar, WhatsApp messages, and printed receipts never updated after editing Settings** — they read a build-time `config.json` snapshot instead of the live database row. All five surfaces now read the current settings.
- **Collecting a payment never reduced the member's outstanding balance** — `pendingAmount`/`paymentStatus` weren't recalculated after `collectPayment`/`renewMembership`, so a member could pay in full and still show as owing money.
- **Editing a member was impossible** — the "Edit" action in the members table opened the same read-only profile page as "View Profile"; there was no update path at all. Added a full edit dialog and `updateMember` action.
- **A member without an email address could only ever be the first one added** — empty strings were stored instead of `NULL` in a unique column, so the second such signup failed with a database error.
- **Checking a member in or out silently did nothing visually** — the attendance table never refreshed after the server action completed.
- **Several action buttons were non-functional**: Members Import/Export, Payments Export, Payment Refund, Settings → Restore Backup and per-backup Download, and the dashboard's quick-attendance floating button.
- **Generated ZIP downloads had no access control** — anyone with the URL could download a customer's license and config. Downloads now require either an authenticated admin session or a signed, time-limited token (used in customer emails).
- **The upload endpoint accepted any file type/size** with no validation, and derived its saved extension from client-supplied data.
- Fixed a React hydration/rendering bug (`useSyncExternalStore` migration for the mobile-breakpoint hook), duplicate-key warnings in list rendering, and ~15 ESLint errors blocking a clean `npm run lint`.
- Added missing database indexes (`Member.status`, `Member.membershipExpiry`, `Payment.paymentDate`, `Attendance.attendanceDate`, etc.) for the queries the Dashboard and Reports pages actually run.
