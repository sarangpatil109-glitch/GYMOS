import { getPayments } from "@shared/actions/payments"
import { getMembers } from "@shared/actions/members"
import { configService } from "@shared/lib/config-service"
import { PaymentsSummary } from "@shared/components/payments/payments-summary"
import { PaymentsTable } from "@shared/components/payments/payments-table"
import { PaymentsClientPage } from "./payments-client-page"

export const dynamic = 'force-dynamic'

export default async function PaymentsPage() {
  const [paymentsResult, membersResult, config] = await Promise.all([
    getPayments(),
    getMembers(),
    configService.getSettings(),
  ])

  const payments = (paymentsResult.success ? paymentsResult.data : []) ?? []
  const members = (membersResult.success ? membersResult.data : []) ?? []

  const receiptConfig = {
    gymName: config.gymName,
    address: config.address,
    phone: config.phone,
  }

  return (
    <div className="flex flex-col gap-6 h-full pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">Manage revenue, collect fees, and generate receipts.</p>
        </div>
        <div className="flex items-center gap-2">
          <PaymentsClientPage members={members as any} payments={payments as any} />
        </div>
      </div>

      <PaymentsSummary payments={payments} />

      <div className="mt-2">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Transaction History</h2>
        <PaymentsTable data={payments} receiptConfig={receiptConfig} />
      </div>
    </div>
  )
}
