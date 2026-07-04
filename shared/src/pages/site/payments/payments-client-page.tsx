"use client"

import { useState } from "react"
import { Button } from "@shared/components/ui/button"
import { Plus, Download } from "lucide-react"
import { toast } from "sonner"
import { CollectPaymentDialog } from "@shared/components/payments/collect-payment-dialog"
import { format } from "date-fns"

interface Payment {
  receiptNumber: string
  member: { fullName: string }
  membershipPlan: string
  amount: number
  paymentMethod: string
  paymentDate: string | Date
  status: string
}

interface PaymentsClientPageProps {
  members: any[]
  payments: Payment[]
}

export function PaymentsClientPage({ members, payments }: PaymentsClientPageProps) {
  const [isCollectOpen, setIsCollectOpen] = useState(false)

  const handleExport = () => {
    if (payments.length === 0) {
      toast.error("No payments to export yet.")
      return
    }

    const header = "Receipt No,Member,Plan,Amount,Method,Date,Status"
    const rows = payments.map((p) =>
      [
        p.receiptNumber,
        `"${p.member.fullName}"`,
        p.membershipPlan,
        p.amount,
        p.paymentMethod,
        format(new Date(p.paymentDate), "yyyy-MM-dd"),
        p.status,
      ].join(",")
    )
    const csv = [header, ...rows].join("\n")

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `payments-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    toast.success("Payments exported as CSV")
  }

  return (
    <>
      <Button variant="outline" className="gap-2 hidden md:flex" onClick={handleExport}>
        <Download className="size-4" /> Export
      </Button>
      <Button className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => setIsCollectOpen(true)}>
        <Plus className="size-4" />
        Collect Payment
      </Button>

      <CollectPaymentDialog
        open={isCollectOpen}
        onOpenChange={setIsCollectOpen}
        members={members}
      />
    </>
  )
}
