import * as z from "zod"

export const memberFormSchema = z.object({
  photo: z.string().optional(),
  fullName: z.string().min(2, { message: "Full name must be at least 2 characters." }),
  phone: z.string().min(10, { message: "Please enter a valid phone number." }),
  email: z.string().email({ message: "Please enter a valid email address." }).optional().or(z.literal("")),
  gender: z.string().optional(),
  dateOfBirth: z.date().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),

  membershipPlan: z.string().min(1, { message: "Please select a membership plan." }),
  membershipStart: z.date({ error: "Start date is required." }),
  membershipExpiry: z.date({ error: "Expiry date is required." }),

  amountPaid: z.number().min(0, "Amount cannot be negative"),
  pendingAmount: z.number().min(0, "Amount cannot be negative"),
  paymentStatus: z.string().default("PAID"),
  status: z.string().default("ACTIVE"),

  notes: z.string().optional(),
})

export type MemberFormValues = z.infer<typeof memberFormSchema>
