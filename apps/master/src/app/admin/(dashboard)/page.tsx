import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Users, FileArchive, Settings2, Activity } from "lucide-react"
import prisma from "@shared/lib/prisma"

export default async function AdminDashboard() {
  const [totalGyms, totalZips] = await Promise.all([
    prisma.customerGym.count(),
    prisma.generatedZip.count(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">SaaS Dashboard</h2>
        <p className="text-muted-foreground mt-1">Overview of your GymOS software business.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGyms}</div>
            <p className="text-xs text-muted-foreground mt-1">Gyms generated</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Generated ZIPs</CardTitle>
            <FileArchive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalZips}</div>
            <p className="text-xs text-muted-foreground mt-1">Software versions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Licenses</CardTitle>
            <Activity className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGyms}</div>
            <p className="text-xs text-muted-foreground mt-1">Ready for use</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
            <Settings2 className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Online</div>
            <p className="text-xs text-muted-foreground mt-1">White Label Engine active</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
