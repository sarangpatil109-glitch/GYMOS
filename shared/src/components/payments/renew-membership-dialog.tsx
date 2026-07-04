"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { renewMembership } from "@shared/actions/payments"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog"
import { Button } from "@shared/components/ui/button"
import { Input } from "@shared/components/ui/input"
import { Label } from "@shared/components/ui/label"
import { RefreshCw } from "lucide-react"

interface RenewMembershipDialogProps {
  memberId: string
  currentPlan: string
}

interface RenewFormValues {
  plan: string
  amount: number
  paymentMethod: string
}

export function RenewMembershipDialog({ memberId, currentPlan }: RenewMembershipDialogProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
  } = useForm<RenewFormValues>({
    defaultValues: {
      plan: currentPlan || "MONTHLY",
      amount: 0,
      paymentMethod: "CASH"
    }
  })

  const onSubmit = async (data: RenewFormValues) => {
    setIsSubmitting(true)
    const result = await renewMembership(memberId, data.plan, Number(data.amount), data.paymentMethod)
    setIsSubmitting(false)

    if (result.success) {
      toast.success("Membership renewed successfully")
      reset()
      setOpen(false)
      router.refresh()
    } else {
      toast.error(result.error || "Failed to renew membership")
    }
  }

  return (
    <>
      <Button className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white w-full mt-4" onClick={() => setOpen(true)}>
        <RefreshCw className="size-4" /> Renew Membership
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Renew Membership</DialogTitle>
            <DialogDescription>
              Select the renewal plan and collect payment. The expiry date will be automatically calculated.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="plan">Renewal Plan</Label>
              <select 
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                {...register("plan")}
              >
                <option value="MONTHLY">Monthly (+1 Month)</option>
                <option value="QUARTERLY">Quarterly (+3 Months)</option>
                <option value="YEARLY">Yearly (+1 Year)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount Collected (₹)</Label>
              <Input type="number" id="amount" {...register("amount")} placeholder="0.00" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Payment Method</Label>
              <select 
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                {...register("paymentMethod")}
              >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="BANK">Bank Transfer</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Confirm Renewal
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
