// ─────────────────────────────────────────────────────────────────────────────
// EmailService — sends the customer installation email (download link, license
// key, and setup instructions) via SMTP.
//
// If SMTP_HOST is not configured, a disposable Ethereal test inbox is created
// automatically so the Email Center works out of the box in development —
// the returned `previewUrl` lets you view the rendered email in a browser.
// ─────────────────────────────────────────────────────────────────────────────

import nodemailer, { type Transporter } from "nodemailer"

export interface InstallationEmailInput {
  to: string
  ownerName: string
  gymName: string
  licenseKey: string
  version: string
  downloadUrl: string
  notes?: string
}

declare const globalThis: {
  emailTransporter?: Transporter
  emailTransporterIsTest?: boolean
} & typeof global

async function getTransporter(): Promise<{ transporter: Transporter; isTest: boolean }> {
  if (globalThis.emailTransporter) {
    return { transporter: globalThis.emailTransporter, isTest: !!globalThis.emailTransporterIsTest }
  }

  let transporter: Transporter
  let isTest = false

  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    })
  } else {
    const testAccount = await nodemailer.createTestAccount()
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    })
    isTest = true
  }

  globalThis.emailTransporter = transporter
  globalThis.emailTransporterIsTest = isTest
  return { transporter, isTest }
}

export function renderInstallationEmailHtml(input: InstallationEmailInput): string {
  const { ownerName, gymName, licenseKey, version, downloadUrl, notes } = input

  return `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:Segoe UI,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:32px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.08);">
            <tr>
              <td style="background:#ea580c;padding:28px 32px;text-align:center;">
                <div style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:0.5px;">GymOS</div>
                <div style="color:#ffedd5;font-size:13px;margin-top:2px;">Premium Fitness Management Software</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;color:#18181b;">
                <p style="font-size:15px;">Hi <strong>${ownerName}</strong>,</p>
                <p style="font-size:15px;line-height:1.6;">
                  Great news! Your custom GymOS software for <strong>${gymName}</strong> has been generated
                  and is ready to install.
                </p>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;border-radius:8px;margin:24px 0;">
                  <tr>
                    <td style="padding:20px;text-align:center;">
                      <div style="font-size:12px;color:#71717a;text-transform:uppercase;letter-spacing:0.5px;font-weight:600;">Your License Key</div>
                      <div style="font-family:Consolas,monospace;font-size:20px;color:#ea580c;letter-spacing:2px;font-weight:700;margin-top:8px;">${licenseKey}</div>
                      <div style="font-size:12px;color:#71717a;margin-top:6px;">Version ${version}</div>
                    </td>
                  </tr>
                </table>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center" style="padding:8px 0 24px;">
                      <a href="${downloadUrl}" style="background:#ea580c;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 28px;border-radius:8px;display:inline-block;">
                        Download GymOS ZIP
                      </a>
                    </td>
                  </tr>
                </table>

                ${notes ? `<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:14px 16px;font-size:14px;color:#7c2d12;margin-bottom:24px;">${notes}</div>` : ""}

                <div style="border-top:1px solid #e4e4e7;padding-top:20px;">
                  <h4 style="font-size:14px;margin:0 0 10px;">Installation Guide</h4>
                  <ol style="font-size:13px;color:#3f3f46;line-height:1.9;padding-left:18px;margin:0;">
                    <li>Download and extract the ZIP file</li>
                    <li>Copy <code>.env.example</code> to <code>.env</code></li>
                    <li>Run <code>npm install</code></li>
                    <li>Run <code>npx prisma generate</code></li>
                    <li>Run <code>npx prisma db push</code></li>
                    <li>Run <code>npm run dev</code> (or <code>npm run build &amp;&amp; npm start</code> for production)</li>
                  </ol>
                </div>
              </td>
            </tr>
            <tr>
              <td style="background:#fafafa;padding:16px 32px;text-align:center;color:#a1a1aa;font-size:12px;">
                Need help? Reply to this email and our team will assist with setup.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

export async function sendInstallationEmail(input: InstallationEmailInput) {
  const { transporter, isTest } = await getTransporter()
  const from = process.env.SMTP_FROM || "GymOS <no-reply@gymos.app>"

  const info = await transporter.sendMail({
    from,
    to: input.to,
    subject: `Your GymOS Software for ${input.gymName} is Ready for Download 🚀`,
    html: renderInstallationEmailHtml(input),
  })

  const previewUrl = isTest ? nodemailer.getTestMessageUrl(info) || undefined : undefined

  return { success: true, messageId: info.messageId, previewUrl, isTest }
}
