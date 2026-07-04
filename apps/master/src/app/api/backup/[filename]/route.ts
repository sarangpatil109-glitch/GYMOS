import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { backupService } from "@shared/lib/backup.service"

export async function GET(request: NextRequest, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params

  if (!backupService.isValidBackupFilename(filename)) {
    return NextResponse.json({ error: "Invalid backup filename" }, { status: 400 })
  }

  try {
    const filepath = backupService.getBackupPath(filename)
    const buffer = await readFile(filepath)

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(buffer.byteLength),
      },
    })
  } catch {
    return NextResponse.json({ error: "Backup file not found" }, { status: 404 })
  }
}
