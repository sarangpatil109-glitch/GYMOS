"use client"

import { Button } from "@shared/components/ui/button"
import { FileText, FileSpreadsheet, Download, Printer } from "lucide-react"
import { useDemo } from "@shared/providers/demo-provider"
import { toast } from "sonner"

interface ReportSummary {
  revenue: { today: number; month: number; year: number }
  members: {
    totalMembers: number
    activeMembers: number
    newMembersThisMonth: number
    expiredMembers: number
    inactiveMembers: number
  }
  attendance: { todayAttendance: number; monthAttendance: number; attendanceRate: number }
  payments: { pendingAmount: number; pendingCount: number; partialCount: number }
}

interface ExportToolbarProps {
  summary: ReportSummary | null
}

function buildReportRows(summary: ReportSummary | null): [string, string | number][] {
  if (!summary) return []
  return [
    ["Revenue Today", summary.revenue.today],
    ["Revenue This Month", summary.revenue.month],
    ["Revenue This Year", summary.revenue.year],
    ["Total Members", summary.members.totalMembers],
    ["Active Members", summary.members.activeMembers],
    ["New Members This Month", summary.members.newMembersThisMonth],
    ["Expired Members", summary.members.expiredMembers],
    ["Inactive Members", summary.members.inactiveMembers],
    ["Attendance Today", summary.attendance.todayAttendance],
    ["Attendance This Month", summary.attendance.monthAttendance],
    ["Attendance Rate (%)", summary.attendance.attendanceRate],
    ["Pending Payment Amount", summary.payments.pendingAmount],
    ["Pending Payment Count", summary.payments.pendingCount],
    ["Partial Payment Count", summary.payments.partialCount],
  ]
}

function downloadBlob(content: string, mimeType: string, filename: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function ExportToolbar({ summary }: ExportToolbarProps) {
  const { withGuard } = useDemo()

  const dateStamp = () => new Date().toISOString().slice(0, 10)

  const handleExportCsv = withGuard(() => {

    const rows = buildReportRows(summary)
    if (rows.length === 0) {
      toast.error("No report data available to export yet.")
      return
    }

    const csv = ["Metric,Value", ...rows.map(([label, value]) => `"${label}",${value}`)].join("\n")
    downloadBlob(csv, "text/csv;charset=utf-8;", `gymos-report-${dateStamp()}.csv`)
    toast.success("Report exported as CSV")
  })

  const handleExportExcel = withGuard(() => {

    const rows = buildReportRows(summary)
    if (rows.length === 0) {
      toast.error("No report data available to export yet.")
      return
    }

    const table = [
      "<table><tr><th>Metric</th><th>Value</th></tr>",
      ...rows.map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`),
      "</table>",
    ].join("")
    downloadBlob(table, "application/vnd.ms-excel", `gymos-report-${dateStamp()}.xls`)
    toast.success("Report exported as Excel")
  })

  const handlePrint = withGuard(() => {
    toast.info("Choose \"Save as PDF\" in the print dialog to export a PDF.")
    window.print()
  })

  return (
    <div className="flex items-center gap-2 print:hidden">
      <Button variant="outline" size="sm" className="gap-2" onClick={handlePrint}>
        <FileText className="size-4 text-rose-500" />
        PDF
      </Button>
      <Button variant="outline" size="sm" className="gap-2" onClick={handleExportCsv}>
        <Download className="size-4 text-blue-500" />
        CSV
      </Button>
      <Button variant="outline" size="sm" className="gap-2" onClick={handleExportExcel}>
        <FileSpreadsheet className="size-4 text-emerald-500" />
        Excel
      </Button>
      <Button variant="outline" size="sm" className="gap-2" onClick={handlePrint}>
        <Printer className="size-4" />
        Print
      </Button>
    </div>
  )
}
