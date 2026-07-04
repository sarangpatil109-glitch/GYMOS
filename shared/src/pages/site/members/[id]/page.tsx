import { getMemberById } from "@shared/actions/members"
import { getMemberAttendance } from "@shared/actions/attendance"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@shared/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@shared/components/ui/avatar"
import { Badge } from "@shared/components/ui/badge"
import { Button } from "@shared/components/ui/button"
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Clock, CreditCard, Activity } from "lucide-react"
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
import { RenewMembershipDialog } from "@shared/components/payments/renew-membership-dialog"
import { MemberProfileActions } from "@shared/components/members/member-profile-actions"

export const dynamic = 'force-dynamic'

export default async function MemberProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [result, attendanceResult] = await Promise.all([
    getMemberById(id),
    getMemberAttendance(id),
  ])

  if (!result.success || !result.data) {
    notFound()
  }

  const member = result.data
  const attendanceHistory = (attendanceResult.success ? attendanceResult.data : []) ?? []
  const recentAttendance = attendanceHistory.slice(0, 5)

  return (
    <div className="flex flex-col gap-6 h-full pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/members">
            <Button variant="outline" size="icon" aria-label="Back to members">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Member Profile</h1>
            <p className="text-muted-foreground">ID: {member.id.toUpperCase()}</p>
          </div>
        </div>
        <MemberProfileActions member={member} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Profile Card & Personal Info */}
        <div className="flex flex-col gap-6 col-span-1">
          <Card className="border-primary/20">
            <CardContent className="pt-6 flex flex-col items-center text-center">
              <Avatar className="size-24 border-2 border-primary/20 mb-4">
                <AvatarImage src={member.photo || ""} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                  {member.fullName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-bold">{member.fullName}</h2>
              <Badge 
                className={`mt-2 ${member.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20' : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'}`}
                variant="outline"
              >
                {member.status}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Phone className="size-4 text-muted-foreground" />
                <span>{member.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="size-4 text-muted-foreground" />
                <span>{member.email || "No email provided"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="size-4 text-muted-foreground" />
                <span>{member.address || "No address provided"}</span>
              </div>
              <div className="h-px bg-border w-full my-2" />
              <div className="flex flex-col gap-1 text-sm">
                <span className="text-muted-foreground">Emergency Contact</span>
                <span className="font-medium">{member.emergencyContact || "None"}</span>
              </div>
              <div className="flex flex-col gap-1 text-sm">
                <span className="text-muted-foreground">Date of Birth</span>
                <span className="font-medium">{member.dateOfBirth ? format(new Date(member.dateOfBirth), "MMMM d, yyyy") : "Unknown"}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Memberships, Payments, Attendance, Notes */}
        <div className="flex flex-col gap-6 col-span-1 md:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="size-5 text-primary" />
                  Membership Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Current Plan</span>
                  <Badge variant="outline" className="font-medium">{member.membershipPlan}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Start Date</span>
                  <span className="text-sm font-medium">{format(new Date(member.membershipStart), "MMM d, yyyy")}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Expiry Date</span>
                  <span className="text-sm font-medium">{format(new Date(member.membershipExpiry), "MMM d, yyyy")}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Joining Date</span>
                  <span className="text-sm font-medium">{format(new Date(member.joinDate), "MMM d, yyyy")}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CreditCard className="size-5 text-primary" />
                  Payment Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge 
                    className={member.paymentStatus === 'PAID' ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20' : 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'}
                    variant="outline"
                  >
                    {member.paymentStatus}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Amount Paid</span>
                  <span className="text-sm font-medium text-emerald-500">₹{member.amountPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending Amount</span>
                  <span className="text-sm font-medium text-rose-500">₹{member.pendingAmount.toLocaleString()}</span>
                </div>
                <RenewMembershipDialog memberId={member.id} currentPlan={member.membershipPlan} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <CreditCard className="size-5 text-primary" />
                Payment History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Receipt</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(!member.payments || member.payments.length === 0) ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground h-24">
                          No payment records found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      member.payments.map((payment: any) => (
                        <TableRow key={payment.id}>
                          <TableCell className="text-sm">{format(new Date(payment.paymentDate), "MMM d, yyyy")}</TableCell>
                          <TableCell className="font-mono text-xs">{payment.receiptNumber}</TableCell>
                          <TableCell className="font-semibold text-emerald-500">₹{payment.amount.toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-normal text-xs">{payment.paymentMethod}</Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="size-5 text-primary" />
                  Attendance Summary
                </CardTitle>
                <CardDescription>Recent check-ins at the gym</CardDescription>
              </div>
              <Badge variant="outline" className="font-medium">{attendanceHistory.length} total visits</Badge>
            </CardHeader>
            <CardContent>
              {recentAttendance.length === 0 ? (
                <div className="h-[150px] flex flex-col items-center justify-center text-muted-foreground bg-muted/20 rounded-md border border-dashed">
                  <Clock className="size-8 mb-2 opacity-20" />
                  <span>No attendance records yet</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentAttendance.map((record) => (
                    <div key={record.id} className="flex items-center justify-between text-sm border-b border-dashed pb-2 last:border-0">
                      <span className="text-muted-foreground">{format(new Date(record.attendanceDate), "MMM d, yyyy")}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{format(new Date(record.checkIn), "hh:mm a")}</span>
                        <span className="text-muted-foreground">→</span>
                        <span className="font-medium">
                          {record.checkOut ? format(new Date(record.checkOut), "hh:mm a") : "Still in"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {member.notes && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{member.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
