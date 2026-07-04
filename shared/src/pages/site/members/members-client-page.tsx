"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@shared/components/ui/button"
import { Plus, Upload, Download } from "lucide-react"
import { MemberFormDialog } from "@shared/components/members/member-form-dialog"
import { bulkCreateMembers } from "@shared/actions/members"
import { parseCsv } from "@shared/lib/csv"
import { format } from "date-fns"
import { useDemo } from "@shared/providers/demo-provider"

interface MemberForExport {
  fullName: string
  phone: string
  email?: string | null
  membershipPlan: string
  membershipStart: string | Date
  membershipExpiry: string | Date
  amountPaid: number
  status: string
}

interface MembersClientPageProps {
  members: MemberForExport[]
}

export function MembersClientPage({ members }: MembersClientPageProps) {
  const router = useRouter()
  const { withGuard } = useDemo()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isImporting, setIsImporting] = useState(false)

  const handleImportClick = withGuard(() => {
    fileInputRef.current?.click()
  })

  const handleExport = withGuard(() => {
    if (members.length === 0) {
      toast.error("No members to export yet.")
      return
    }

    const header = "fullName,phone,email,membershipPlan,membershipStart,membershipExpiry,amountPaid,status"
    const rows = members.map((m) =>
      [
        `"${m.fullName}"`,
        m.phone,
        m.email || "",
        m.membershipPlan,
        format(new Date(m.membershipStart), "yyyy-MM-dd"),
        format(new Date(m.membershipExpiry), "yyyy-MM-dd"),
        m.amountPaid,
        m.status,
      ].join(",")
    )
    const csv = [header, ...rows].join("\n")

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `members-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    toast.success("Members exported as CSV")
  })

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    try {
      const text = await file.text()
      const rows = parseCsv(text)
      if (rows.length < 2) {
        toast.error("CSV file has no data rows.")
        return
      }

      const header = rows[0].map((h) => h.trim())
      const dataRows = rows.slice(1).map((cells) => {
        const record: Record<string, string> = {}
        header.forEach((key, i) => { record[key] = cells[i]?.trim() ?? "" })
        return {
          fullName: record.fullName,
          phone: record.phone,
          email: record.email,
          membershipPlan: record.membershipPlan,
          membershipStart: record.membershipStart,
          membershipExpiry: record.membershipExpiry,
          amountPaid: record.amountPaid,
        }
      })

      const result = await bulkCreateMembers(dataRows)
      if (result.created > 0) {
        toast.success(`Imported ${result.created} member${result.created === 1 ? "" : "s"}`)
        router.refresh()
      }
      if (result.failed > 0) {
        toast.error(`${result.failed} row${result.failed === 1 ? "" : "s"} skipped`, {
          description: result.errors.join("; "),
        })
      }
    } catch {
      toast.error("Failed to read CSV file")
    } finally {
      setIsImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleImportFile}
      />
      <Button
        variant="outline"
        className="gap-2 hidden md:flex"
        loading={isImporting}
        onClick={handleImportClick}
      >
        <Upload className="size-4" /> Import
      </Button>
      <Button variant="outline" className="gap-2 hidden md:flex" onClick={handleExport}>
        <Download className="size-4" /> Export
      </Button>
      <Button className="gap-2" onClick={() => setIsAddOpen(true)}>
        <Plus className="size-4" />
        Add Member
      </Button>

      <MemberFormDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
    </>
  )
}
