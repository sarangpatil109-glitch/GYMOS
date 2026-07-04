import prisma from "@shared/lib/prisma"
import { DownloadsTable } from "./downloads-table"

export default async function DownloadsPage() {
  const zips = await prisma.generatedZip.findMany({
    orderBy: { createdAt: "desc" },
    include: { customerGym: true }
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Downloads Center</h2>
        <p className="text-muted-foreground mt-1">Manage generated software packages.</p>
      </div>

      <DownloadsTable
        zips={zips.map((z) => ({
          id: z.id,
          filename: z.filename,
          version: z.version,
          sizeBytes: z.sizeBytes,
          createdAt: z.createdAt,
          customerGymId: z.customerGymId,
          gymName: z.customerGym.gymName,
        }))}
      />
    </div>
  )
}
