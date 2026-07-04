import prisma from "@shared/lib/prisma"
import { CustomersTable } from "./customers-table"

export default async function CustomersPage() {
  const customers = await prisma.customerGym.findMany({
    orderBy: { createdAt: "desc" },
    include: { generatedZips: { orderBy: { createdAt: "desc" } } }
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Customers</h2>
          <p className="text-muted-foreground mt-1">Manage all GymOS white-label installations.</p>
        </div>
      </div>
      <CustomersTable data={customers} />
    </div>
  )
}
