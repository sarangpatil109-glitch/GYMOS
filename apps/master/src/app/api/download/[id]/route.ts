import { NextRequest, NextResponse } from "next/server"
import { readFile, stat } from "fs/promises"
import path from "path"
import prisma from "@shared/lib/prisma"
import { verifyDownloadToken } from "@/lib/download-token"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const token = request.nextUrl.searchParams.get("token")

  const isValid = await verifyDownloadToken(id, token)
  if (!isValid) {
    return NextResponse.json({ error: "Invalid or expired download link" }, { status: 403 })
  }

  const zip = await prisma.generatedZip.findUnique({ where: { id } })
  if (!zip) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  const filePath = path.join(process.cwd(), "public", "uploads", "software", zip.filename)

  try {
    await stat(filePath)
  } catch {
    return NextResponse.json({ error: "File not found on disk" }, { status: 404 })
  }

  const buffer = await readFile(filePath)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${zip.filename}"`,
      "Content-Length": String(buffer.byteLength),
    },
  })
}
