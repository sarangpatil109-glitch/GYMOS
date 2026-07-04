import * as z from "zod"

export const paymentFormSchema = z.object({
  memberId: z.string().min(1, "Please select a member"),
  membershipPlan: z.string().min(1, "Please select a plan"),
  amount: z.number().min(1, "Amount must be greater than 0"),
  paymentMethod: z.string().min(1, "Please select a payment method"),
  paymentDate: z.date({
    error: "Payment date is required",
  }),
  notes: z.string().optional(),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>
