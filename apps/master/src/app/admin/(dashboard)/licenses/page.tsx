import prisma from "@shared/lib/prisma"
import { format } from "date-fns"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@shared/components/ui/table"
import { Badge } from "@shared/components/ui/badge"

export default async function LicensesPage() {
  const gyms = await prisma.customerGym.findMany({
    orderBy: { createdAt: "desc" }
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Licenses</h2>
        <p className="text-muted-foreground mt-1">Manage all GymOS software licenses.</p>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>License Key</TableHead>
              <TableHead>Customer Gym</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Issued</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {gyms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No licenses found.
                </TableCell>
              </TableRow>
            ) : (
              gyms.map((gym: any) => (
                <TableRow key={gym.id}>
                  <TableCell className="font-mono font-medium">{gym.licenseKey}</TableCell>
                  <TableCell>
                    <div className="font-medium">{gym.gymName}</div>
                    <div className="text-xs text-muted-foreground">{gym.ownerName}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={gym.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"}>
                      {gym.status}
                    </Badge>
                  </TableCell>
                  <TableCell>LIFETIME</TableCell>
                  <TableCell>{format(new Date(gym.createdAt), "MMM d, yyyy")}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
