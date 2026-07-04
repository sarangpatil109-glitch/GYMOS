import { getTodayAttendance } from "@shared/actions/attendance"
import { getMembers } from "@shared/actions/members"
import { AttendanceSummary } from "@shared/components/attendance/attendance-summary"
import { AttendanceTable } from "@shared/components/attendance/attendance-table"

export const dynamic = 'force-dynamic'

export default async function AttendancePage() {
  const [attendanceResult, membersResult] = await Promise.all([
    getTodayAttendance(),
    getMembers()
  ])

  const attendanceRecords = (attendanceResult.success ? attendanceResult.data : []) ?? []
  const allMembers = (membersResult.success ? membersResult.data : []) ?? []

  return (
    <div className="flex flex-col gap-6 h-full pb-10 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">Track member check-ins and gym usage.</p>
        </div>
      </div>

      <AttendanceSummary 
        totalMembers={allMembers.length} 
        presentToday={attendanceRecords.length} 
      />

      <div className="mt-2">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Today&apos;s Visitors</h2>
        <AttendanceTable data={attendanceRecords} allMembers={allMembers} />
      </div>
    </div>
  )
}
