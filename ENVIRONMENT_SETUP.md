# Environment Setup

GymOS reads configuration from a `.env` file at the project root (see `.env.example` for a template). This file is git-ignored — never commit real secrets.

## Required for every deployment

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite connection string. Default `file:./dev.db` is fine for most self-hosted installs. |

## Required for the Admin Panel (master project only)

A white-labeled customer ZIP does not include `/admin`, so these are only needed on the vendor's own master deployment.

| Variable | Description |
|---|---|
| `ADMIN_PASSWORD` | Plaintext password checked against the login form at `/admin/login`. Change the default before deploying anywhere reachable from the internet. |
| `ADMIN_SESSION_SECRET` | Secret key used to sign admin session cookies and per-download tokens (HMAC-SHA256). Generate one with: |

```bash
openssl rand -hex 32
```

> If `openssl` isn't available, any long random hex string works — e.g. via Node:
> `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

**Do not reuse the same `ADMIN_SESSION_SECRET` across environments** (dev/staging/prod) — rotating it immediately invalidates all existing admin sessions and download links, which is the intended behavior if it's ever leaked.

## Optional: Outbound Email (Email Center)

The Admin Panel's Email Center sends customers their license key and a signed download link.

| Variable | Description |
|---|---|
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP port (default `587`) |
| `SMTP_SECURE` | `"true"` for port 465, otherwise `"false"` |
| `SMTP_USER` / `SMTP_PASS` | SMTP credentials |
| `SMTP_FROM` | From address, e.g. `"GymOS <no-reply@yourdomain.com>"` |

**If `SMTP_HOST` is not set**, GymOS automatically creates a disposable [Ethereal](https://ethereal.email/) test inbox and returns a preview link in the UI instead of sending a real email. This means the Email Center works out of the box in development with zero configuration — just don't forget to set real SMTP credentials before relying on it in production.

## Optional: Public URL

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Absolute base URL of this deployment (e.g. `https://gymos.yourdomain.com`). Used to build the download link embedded in installation emails. Defaults to `http://localhost:3000`, which only works for local testing. |

## Verifying your setup

```bash
node -e "require('dotenv').config(); console.log(!!process.env.ADMIN_SESSION_SECRET, !!process.env.DATABASE_URL)"
```

Both should print `true`. Then start the app and confirm:

- `/` loads the gym management dashboard.
- `/admin/login` redirects unauthenticated visits to itself, and a correct `ADMIN_PASSWORD` logs you into `/admin`.
- Settings → Email Center (Admin Panel) sends a test email and, if no SMTP is configured, shows an Ethereal preview link.
