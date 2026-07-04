import { getMemberAttendance } from "@shared/actions/attendance"
import { getMemberById } from "@shared/actions/members"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Button } from "@shared/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@shared/components/ui/avatar"
import { ArrowLeft, Calendar, Table as TableIcon, TrendingUp, Clock } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@shared/components/ui/table"

export const dynamic = 'force-dynamic'

export default async function MemberAttendanceHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [memberResult, attendanceResult] = await Promise.all([
    getMemberById(id),
    getMemberAttendance(id)
  ])

  if (!memberResult.success || !memberResult.data) {
    notFound()
  }

  const member = memberResult.data
  const history = (attendanceResult.success ? attendanceResult.data : []) ?? []
  
  const totalDays = 30 // Example baseline for percentage calculation
  const percentage = Math.round((history.length / totalDays) * 100)

  return (
    <div className="flex flex-col gap-6 h-full pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/attendance">
            <Button variant="outline" size="icon" aria-label="Back to attendance">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Attendance History</h1>
            <p className="text-muted-foreground">Detailed logs for {member.fullName}</p>
          </div>
        </div>
      </div>

      {/* Member Summary Header */}
      <Card className="bg-muted/30">
        <CardContent className="p-6 flex items-center gap-6">
          <Avatar className="size-16 border-2 border-primary/20">
            <AvatarImage src={member.photo || ""} />
            <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
              {member.fullName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <h2 className="text-2xl font-bold">{member.fullName}</h2>
            <span className="text-muted-foreground">{member.membershipPlan} Plan</span>
          </div>
          
          <div className="ml-auto flex gap-6">
             <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-primary">{history.length}</span>
              <span className="text-sm text-muted-foreground flex items-center gap-1"><Calendar className="size-3"/> Total Visits</span>
             </div>
             <div className="h-12 w-px bg-border my-auto"></div>
             <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-emerald-500">{percentage}%</span>
              <span className="text-sm text-muted-foreground flex items-center gap-1"><TrendingUp className="size-3"/> 30-Day Rate</span>
             </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View Placeholder */}
        <Card className="lg:col-span-1 h-[400px]">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="size-4" /> Calendar View
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center h-[300px] border-t bg-muted/10">
            <div className="text-muted-foreground text-center">
              <Calendar className="size-10 mx-auto mb-2 opacity-20" />
              <p>Calendar Component</p>
            </div>
          </CardContent>
        </Card>

        {/* Table View */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TableIcon className="size-4" /> Detailed Logs
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                <Clock className="size-10 mb-2 opacity-20" />
                <p>No attendance records found.</p>
              </div>
            ) : (
              <div className="overflow-y-auto max-h-[400px]">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Check In</TableHead>
                      <TableHead>Check Out</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((record: any) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">
                          {format(new Date(record.attendanceDate), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          {format(new Date(record.checkIn), "hh:mm a")}
                        </TableCell>
                        <TableCell>
                          {record.checkOut ? format(new Date(record.checkOut), "hh:mm a") : "--:--"}
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/10 text-emerald-500">
                            {record.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
