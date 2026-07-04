"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { paymentFormSchema, PaymentFormValues } from "@shared/lib/validations/payment"
import { collectPayment } from "@shared/actions/payments"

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

interface CollectPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  members: any[]
  defaultMemberId?: string
}

export function CollectPaymentDialog({ open, onOpenChange, members, defaultMemberId }: CollectPaymentDialogProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      memberId: defaultMemberId || "",
      membershipPlan: "MONTHLY",
      paymentMethod: "CASH",
      paymentDate: new Date(),
    }
  })

  const onSubmit = async (data: PaymentFormValues) => {
    setIsSubmitting(true)
    const result = await collectPayment(data)
    setIsSubmitting(false)

    if (result.success) {
      toast.success("Payment collected successfully")
      reset()
      onOpenChange(false)
      router.refresh()
    } else {
      toast.error(result.error || "Failed to collect payment")
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Collect Payment</DialogTitle>
            <DialogDescription>
              Record a new payment and automatically generate a receipt.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="memberId">Select Member *</Label>
              <select 
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                {...register("memberId")}
              >
                <option value="">-- Choose Member --</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.fullName} ({m.phone})</option>
                ))}
              </select>
              {errors.memberId && <p className="text-xs text-destructive">{errors.memberId.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="membershipPlan">Plan *</Label>
                <select 
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                  {...register("membershipPlan")}
                >
                  <option value="MONTHLY">Monthly</option>
                  <option value="QUARTERLY">Quarterly</option>
                  <option value="YEARLY">Yearly</option>
                  <option value="CUSTOM">Custom</option>
                </select>
                {errors.membershipPlan && <p className="text-xs text-destructive">{errors.membershipPlan.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹) *</Label>
                <Input type="number" id="amount" {...register("amount", { valueAsNumber: true })} placeholder="0.00" />
                {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method *</Label>
                <select 
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                  {...register("paymentMethod")}
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Credit/Debit Card</option>
                  <option value="BANK">Bank Transfer</option>
                  <option value="OTHER">Other</option>
                </select>
                {errors.paymentMethod && <p className="text-xs text-destructive">{errors.paymentMethod.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentDate">Date *</Label>
                <Input type="date" id="paymentDate" {...register("paymentDate", { valueAsDate: true })} />
                {errors.paymentDate && <p className="text-xs text-destructive">{errors.paymentDate.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input id="notes" {...register("notes")} placeholder="Optional transaction notes" />
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Collect Payment
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
