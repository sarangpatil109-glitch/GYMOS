import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { IndianRupee, TrendingUp, Clock, Wallet } from "lucide-react"

interface PaymentsSummaryProps {
  payments: any[]
}

export function PaymentsSummary({ payments }: PaymentsSummaryProps) {
  const today = new Date()
  
  const todayRevenue = payments
    .filter(p => new Date(p.paymentDate).toDateString() === today.toDateString())
    .reduce((sum, p) => sum + p.amount, 0)
    
  const monthRevenue = payments
    .filter(p => new Date(p.paymentDate).getMonth() === today.getMonth())
    .reduce((sum, p) => sum + p.amount, 0)

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0)
  const pendingCount = payments.filter(p => p.status === 'PENDING').length

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Today&apos;s Collection</CardTitle>
          <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-500">
            <IndianRupee className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight">₹{todayRevenue.toLocaleString()}</div>
          <p className="mt-2 text-xs text-muted-foreground">Collected today</p>
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Collection</CardTitle>
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <TrendingUp className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight">₹{monthRevenue.toLocaleString()}</div>
          <p className="mt-2 text-xs text-muted-foreground">This month</p>
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Pending Payments</CardTitle>
          <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-500">
            <Clock className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight text-rose-500">{pendingCount}</div>
          <p className="mt-2 text-xs text-muted-foreground">Require follow-up</p>
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
          <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-500">
            <Wallet className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight">₹{totalRevenue.toLocaleString()}</div>
          <p className="mt-2 text-xs text-muted-foreground">All time earnings</p>
        </CardContent>
      </Card>
    </div>
  )
}
