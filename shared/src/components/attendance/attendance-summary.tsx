import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Users, UserCheck, UserX, Activity } from "lucide-react"

interface SummaryProps {
  totalMembers: number
  presentToday: number
}

export function AttendanceSummary({ totalMembers, presentToday }: SummaryProps) {
  const absent = totalMembers - presentToday
  const percentage = totalMembers > 0 ? Math.round((presentToday / totalMembers) * 100) : 0

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Members</CardTitle>
          <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-500">
            <Users className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight">{totalMembers}</div>
          <p className="mt-2 text-xs text-muted-foreground">Active gym members</p>
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Present Today</CardTitle>
          <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-500">
            <UserCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight text-emerald-500">{presentToday}</div>
          <p className="mt-2 text-xs text-muted-foreground">Checked-in today</p>
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Absent Members</CardTitle>
          <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-500">
            <UserX className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight">{absent}</div>
          <p className="mt-2 text-xs text-muted-foreground">Yet to check-in</p>
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Attendance Rate</CardTitle>
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <Activity className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight">{percentage}%</div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-muted">
            <div className="h-1.5 rounded-full bg-primary transition-all duration-500" style={{ width: `${percentage}%` }}></div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
