"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { memberFormSchema, MemberFormValues } from "@shared/lib/validations/member"
import { createMember, updateMember } from "@shared/actions/members"
import { useDemo } from "@shared/providers/demo-provider"
import { useRouter } from "next/navigation"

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

type EditableMember = {
  id: string
  fullName: string
  phone: string
  email?: string | null
  gender?: string | null
  address?: string | null
  membershipPlan: string
  membershipStart: string | Date
  membershipExpiry: string | Date
  amountPaid: number
}

interface MemberFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  member?: EditableMember
}

function toDateInputDefaults(member?: EditableMember): Partial<MemberFormValues> {
  if (!member) {
    return { membershipPlan: "MONTHLY", amountPaid: 0, pendingAmount: 0 }
  }
  return {
    fullName: member.fullName,
    phone: member.phone,
    email: member.email ?? "",
    gender: member.gender ?? "",
    address: member.address ?? "",
    membershipPlan: member.membershipPlan,
    membershipStart: new Date(member.membershipStart),
    membershipExpiry: new Date(member.membershipExpiry),
    amountPaid: member.amountPaid,
  }
}

export function MemberFormDialog({ open, onOpenChange, member }: MemberFormDialogProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isEditMode = !!member

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MemberFormValues>({
    // zod v4's optional-field inference doesn't line up with react-hook-form's
    // FieldValues constraint yet; this cast is a known, narrow workaround.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(memberFormSchema) as any,
    defaultValues: toDateInputDefaults(member),
  })

  useEffect(() => {
    if (open) reset(toDateInputDefaults(member))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, member])

  const onSubmit = async (data: MemberFormValues) => {
    setIsSubmitting(true)
    const result = isEditMode ? await updateMember(member!.id, data) : await createMember(data)
    setIsSubmitting(false)

    if (result.success) {
      toast.success(isEditMode ? "Member updated successfully" : "Member added successfully")
      reset()
      onOpenChange(false)
      router.refresh()
    } else {
      toast.error(result.error || "Something went wrong")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Edit Member" : "Add New Member"}</DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update this member's details. Click save when you're done."
              : "Enter the details of the new member. Click save when you're done."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input id="fullName" {...register("fullName")} placeholder="e.g. John Doe" />
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input id="phone" {...register("phone")} placeholder="e.g. 9876543210" />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" {...register("email")} placeholder="john@example.com" />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <select
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50"
                {...register("gender")}
              >
                <option value="">Select Gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" {...register("address")} placeholder="123 Main St, City" />
            </div>
          </div>

          <div className="h-px bg-border w-full my-4" />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="membershipPlan">Membership Plan *</Label>
              <select
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                {...register("membershipPlan")}
              >
                <option value="MONTHLY">Monthly Plan</option>
                <option value="QUARTERLY">Quarterly Plan</option>
                <option value="YEARLY">Yearly Plan</option>
              </select>
              {errors.membershipPlan && <p className="text-xs text-destructive">{errors.membershipPlan.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="membershipStart">Start Date *</Label>
              <Input type="date" id="membershipStart" {...register("membershipStart", { valueAsDate: true })} />
              {errors.membershipStart && <p className="text-xs text-destructive">{errors.membershipStart.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="membershipExpiry">Expiry Date *</Label>
              <Input type="date" id="membershipExpiry" {...register("membershipExpiry", { valueAsDate: true })} />
              {errors.membershipExpiry && <p className="text-xs text-destructive">{errors.membershipExpiry.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="amountPaid">Amount Paid (₹)</Label>
              <Input type="number" id="amountPaid" {...register("amountPaid", { valueAsNumber: true })} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {isEditMode ? "Save Changes" : "Save Member"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
