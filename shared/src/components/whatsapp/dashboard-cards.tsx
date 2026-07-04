import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Badge } from "@shared/components/ui/badge"
import { Button } from "@shared/components/ui/button"
import { Send, CalendarClock, Users, BellRing } from "lucide-react"
import { format, differenceInDays } from "date-fns"

interface DashboardProps {
  sentToday: number
  scheduled: number
  expiringMembers: any[]
  upcomingBirthdays: any[]
  onSendClick: (templateType: string) => void
}

export function WhatsAppDashboardCards({ sentToday, scheduled, expiringMembers, upcomingBirthdays, onSendClick }: DashboardProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Stats */}
      <div className="flex flex-col gap-4 lg:col-span-1">
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sent Today</CardTitle>
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-500">
              <Send className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-[1.75rem] leading-none font-bold tracking-tight">{sentToday}</div>
            <p className="mt-2 text-xs text-muted-foreground">Messages dispatched</p>
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Scheduled / Prepared</CardTitle>
            <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-500">
              <CalendarClock className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-[1.75rem] leading-none font-bold tracking-tight">{scheduled}</div>
            <p className="mt-2 text-xs text-muted-foreground">Awaiting dispatch</p>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Members */}
      <Card className="lg:col-span-1">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <BellRing className="size-4 text-rose-500" /> Expiring Soon
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {expiringMembers.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No upcoming expirations</p>
          ) : (
            expiringMembers.map(m => {
              const days = differenceInDays(new Date(m.membershipExpiry), new Date())
              return (
                <div key={m.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium">{m.fullName}</p>
                    <p className="text-xs text-muted-foreground">Expires {format(new Date(m.membershipExpiry), "MMM d")}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={days <= 3 ? "text-rose-500" : "text-amber-500"}>
                      {days}d left
                    </Badge>
                    <Button size="icon" variant="ghost" className="size-7 text-[#25D366]" aria-label={`Send renewal reminder to ${m.fullName}`} onClick={() => onSendClick("RENEWAL")}>
                      <Send className="size-3.5" />
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>

      {/* Upcoming Birthdays */}
      <Card className="lg:col-span-1">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Users className="size-4 text-violet-500" /> Upcoming Birthdays
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {upcomingBirthdays.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No birthdays on record</p>
          ) : (
            upcomingBirthdays.map(m => (
              <div key={m.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium">{m.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.dateOfBirth ? format(new Date(m.dateOfBirth), "MMMM d") : "Date unknown"}
                  </p>
                </div>
                <Button size="icon" variant="ghost" className="size-7 text-[#25D366]" aria-label={`Send birthday wish to ${m.fullName}`} onClick={() => onSendClick("BIRTHDAY")}>
                  <Send className="size-3.5" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
