// ─────────────────────────────────────────────────────────────────────────────
// BackupService — architecture ready for full SQLite file snapshots.
//
// V1: Creates a JSON export of all key tables and logs it to BackupLog.
// V2: Will stream the raw .db file and optionally upload to cloud storage.
// ─────────────────────────────────────────────────────────────────────────────

import prisma from "@shared/lib/prisma"
import fs from "fs"
import path from "path"

const BACKUP_DIR = path.join(process.cwd(), "backups")
const BACKUP_FILENAME_PATTERN = /^gymos-backup-\d+\.json$/

export interface BackupMeta {
  id: string
  filename: string
  size: number
  status: string
  createdAt: Date
}

class BackupService {
  async ensureDir() {
    if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true })
  }

  /** Create a JSON backup of all critical tables. */
  async createBackup(): Promise<{ success: boolean; filename?: string; error?: string }> {
    try {
      await this.ensureDir()

      const [members, payments, attendance, templates] = await Promise.all([
        prisma.member.findMany(),
        prisma.payment.findMany(),
        prisma.attendance.findMany(),
        prisma.messageTemplate.findMany(),
      ])

      const payload = {
        version: "1.0.0",
        createdAt: new Date().toISOString(),
        data: { members, payments, attendance, templates },
      }

      const filename = `gymos-backup-${Date.now()}.json`
      const filepath = path.join(BACKUP_DIR, filename)
      const content = JSON.stringify(payload, null, 2)
      fs.writeFileSync(filepath, content, "utf8")

      const size = Buffer.byteLength(content, "utf8")

      await prisma.backupLog.create({
        data: { filename, size, status: "SUCCESS" }
      })

      return { success: true, filename }
    } catch (error) {
      await prisma.backupLog.create({
        data: { filename: "N/A", status: "FAILED", notes: String(error) }
      })
      return { success: false, error: String(error) }
    }
  }

  async getBackupHistory(): Promise<BackupMeta[]> {
    return prisma.backupLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 })
  }

  /** Validates a filename came from our own naming scheme before touching disk. */
  isValidBackupFilename(filename: string): boolean {
    return BACKUP_FILENAME_PATTERN.test(filename)
  }

  /** Returns an absolute path for download — route handler does the streaming. */
  getBackupPath(filename: string): string {
    return path.join(BACKUP_DIR, filename)
  }

  /** Restores Member/Payment/Attendance/MessageTemplate tables from a JSON backup. */
  async restoreBackup(filename: string): Promise<{ success: boolean; error?: string }> {
    if (!this.isValidBackupFilename(filename)) {
      return { success: false, error: "Invalid backup filename" }
    }

    const filepath = this.getBackupPath(filename)
    if (!fs.existsSync(filepath)) {
      return { success: false, error: "Backup file not found" }
    }

    try {
      const raw = fs.readFileSync(filepath, "utf8")
      const payload = JSON.parse(raw)
      const { members, payments, attendance, templates } = payload?.data ?? {}

      if (!Array.isArray(members) || !Array.isArray(payments) || !Array.isArray(attendance)) {
        return { success: false, error: "Backup file is malformed" }
      }

      await prisma.$transaction([
        // Children first to satisfy foreign keys, then the parent table.
        prisma.attendance.deleteMany({}),
        prisma.payment.deleteMany({}),
        prisma.messageLog.deleteMany({}),
        prisma.member.deleteMany({}),
        prisma.messageTemplate.deleteMany({}),
        prisma.member.createMany({ data: members }),
        prisma.payment.createMany({ data: payments }),
        prisma.attendance.createMany({ data: attendance }),
        ...(Array.isArray(templates) && templates.length > 0
          ? [prisma.messageTemplate.createMany({ data: templates })]
          : []),
      ])

      return { success: true }
    } catch (error) {
      console.error("Failed to restore backup:", error)
      return { success: false, error: "Failed to restore backup" }
    }
  }
}

export const backupService = new BackupService()
