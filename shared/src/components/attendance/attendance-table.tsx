"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@shared/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@shared/components/ui/avatar"
import { Badge } from "@shared/components/ui/badge"
import { Button } from "@shared/components/ui/button"
import { EmptyState } from "@shared/components/ui/empty-state"
import { LogIn, LogOut, Search, CalendarCheck } from "lucide-react"
import { format } from "date-fns"
import { Input } from "@shared/components/ui/input"
import { checkIn, checkOut } from "@shared/actions/attendance"
import { QuickAttendanceFab } from "@shared/components/attendance/quick-attendance-fab"

interface AttendanceTableProps {
  data: any[] // We'll type this properly in production
  allMembers: any[] // Used for quick search/check-in
}

export function AttendanceTable({ data, allMembers }: AttendanceTableProps) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const handleCheckIn = async (memberId: string, fullName: string) => {
    setIsProcessing(true)
    const result = await checkIn(memberId)
    setIsProcessing(false)

    if (result.success) {
      toast.success(`${fullName} checked in`)
      router.refresh()
    } else {
      toast.error(result.error || "Failed to check in")
    }
  }

  const handleCheckOut = async (attendanceId: string, fullName: string) => {
    setIsProcessing(true)
    const result = await checkOut(attendanceId)
    setIsProcessing(false)

    if (result.success) {
      toast.success(`${fullName} checked out`)
      router.refresh()
    } else {
      toast.error(result.error || "Failed to check out")
    }
  }

  // Determine which list to show based on search
  const isSearching = searchTerm.length > 0
  const displayList = isSearching
    ? allMembers.filter(m => m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || m.phone.includes(searchTerm))
    : data

  return (
    <div className="flex flex-col gap-4">
      {/* Action Bar */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)] md:flex-row">
        <div className="relative w-full md:w-96">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            placeholder="Search member to check-in..."
            aria-label="Search member to check-in"
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Badge variant="outline" className="shrink-0 gap-1.5 px-3 py-1.5">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {data.length} checked in today
        </Badge>
      </div>

      {/* Data Table */}
      {!isSearching && data.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No check-ins today"
          description="Search for a member above to check them in for today's session."
        />
      ) : (
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Member</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Check In</TableHead>
              <TableHead>Check Out</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayList.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-32 text-muted-foreground">
                  No members found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              displayList.map((item) => {
                // If searching, we display members and need to know if they checked in today
                const member = isSearching ? item : item.member
                const attendanceRecord = isSearching
                  ? data.find(a => a.memberId === member.id)
                  : item

                const hasCheckedIn = !!attendanceRecord
                const hasCheckedOut = hasCheckedIn && !!attendanceRecord.checkOut

                return (
                  <TableRow key={attendanceRecord?.id ?? member.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="flex items-center gap-3 py-3">
                      <Avatar className="size-10 border border-border">
                        <AvatarImage src={member.photo || ""} />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {member.fullName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium text-sm">{member.fullName}</span>
                        <span className="text-xs text-muted-foreground">{member.phone}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline" className="font-normal">{member.membershipPlan}</Badge>
                    </TableCell>

                    <TableCell>
                      {hasCheckedIn ? (
                        <span className="text-sm font-medium flex items-center gap-2">
                          <span className="size-2 rounded-full bg-emerald-500"></span>
                          {format(new Date(attendanceRecord.checkIn), "hh:mm a")}
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">--:--</span>
                      )}
                    </TableCell>

                    <TableCell>
                      {hasCheckedOut ? (
                        <span className="text-sm font-medium flex items-center gap-2">
                          <span className="size-2 rounded-full bg-rose-500"></span>
                          {format(new Date(attendanceRecord.checkOut), "hh:mm a")}
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">--:--</span>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      {!hasCheckedIn ? (
                        <Button
                          size="sm"
                          className="bg-emerald-500 hover:bg-emerald-600 text-white gap-2"
                          onClick={() => handleCheckIn(member.id, member.fullName)}
                          disabled={isProcessing}
                        >
                          <LogIn className="size-4" /> Check In
                        </Button>
                      ) : !hasCheckedOut ? (
                        <Button
                          size="sm"
                          className="bg-rose-500 hover:bg-rose-600 text-white gap-2"
                          onClick={() => handleCheckOut(attendanceRecord.id, member.fullName)}
                          disabled={isProcessing}
                        >
                          <LogOut className="size-4" /> Check Out
                        </Button>
                      ) : (
                        <Badge className="bg-muted text-muted-foreground hover:bg-muted">Completed</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
      )}

      <QuickAttendanceFab
        onOpenSearch={() => {
          searchInputRef.current?.focus()
          searchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
        }}
      />
    </div>
  )
}
