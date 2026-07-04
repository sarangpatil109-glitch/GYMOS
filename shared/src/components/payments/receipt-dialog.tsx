"use client"

import {
  Dialog,
  DialogContent,
} from "@shared/components/ui/dialog"
import { Button } from "@shared/components/ui/button"
import { Printer } from "lucide-react"
import { format } from "date-fns"

interface ReceiptDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  paymentData: any | null
  config: { gymName: string; address: string; phone: string }
}

export function ReceiptDialog({ open, onOpenChange, paymentData, config }: ReceiptDialogProps) {
  if (!paymentData) return null

  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-background">
        {/* Printable Area - We use a print-specific CSS class usually, but inline works here */}
        <div id="printable-receipt" className="p-8 pb-4">
          <div className="text-center mb-6 border-b pb-6">
            <h1 className="text-3xl font-bold uppercase tracking-tight text-foreground">{config.gymName}</h1>
            <p className="text-sm text-muted-foreground mt-1">{config.address}</p>
            <p className="text-sm text-muted-foreground">Phone: {config.phone}</p>
          </div>

          <div className="flex justify-between items-center mb-8 bg-muted/30 p-3 rounded-md">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Receipt No</p>
              <p className="font-mono font-bold text-sm">{paymentData.receiptNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Date</p>
              <p className="font-semibold text-sm">{format(new Date(paymentData.paymentDate), "dd MMM yyyy")}</p>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex justify-between border-b border-dashed pb-2">
              <span className="text-muted-foreground">Received From</span>
              <span className="font-bold">{paymentData.member.fullName}</span>
            </div>
            <div className="flex justify-between border-b border-dashed pb-2">
              <span className="text-muted-foreground">Membership Plan</span>
              <span className="font-semibold">{paymentData.membershipPlan}</span>
            </div>
            <div className="flex justify-between border-b border-dashed pb-2">
              <span className="text-muted-foreground">Payment Method</span>
              <span className="font-semibold">{paymentData.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-lg font-bold">Total Amount</span>
              <span className="text-2xl font-bold text-foreground">₹{paymentData.amount.toLocaleString()}</span>
            </div>
          </div>

          <div className="text-center mt-12 mb-4">
            <p className="text-sm font-semibold italic text-muted-foreground border-t pt-4">
              Thank you for choosing {config.gymName}!
            </p>
          </div>
        </div>

        {/* Non-printable Action Bar */}
        <div className="bg-muted p-4 flex justify-end gap-2 border-t print:hidden">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={handlePrint} className="gap-2">
            <Printer className="size-4" /> Print Receipt
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
