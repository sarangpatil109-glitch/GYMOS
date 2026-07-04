import prisma from "@shared/lib/prisma"
import { EmailComposer } from "./email-composer"

export default async function EmailCenterPage() {
  const customers = await prisma.customerGym.findMany({
    orderBy: { createdAt: "desc" },
    include: { generatedZips: { orderBy: { createdAt: "desc" }, take: 1 } },
  })

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Email Center</h2>
        <p className="text-muted-foreground mt-1">Send professional installation emails to your customers.</p>
      </div>

      <EmailComposer
        customers={customers.map((c) => ({
          id: c.id,
          gymName: c.gymName,
          ownerName: c.ownerName,
          email: c.email,
          licenseKey: c.licenseKey,
          version: c.version,
          hasZip: c.generatedZips.length > 0,
        }))}
      />
    </div>
  )
}
