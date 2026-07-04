"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@shared/components/ui/table"
import { Badge } from "@shared/components/ui/badge"
import { Button } from "@shared/components/ui/button"
import { Printer, MoreHorizontal, Search, Receipt, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { Input } from "@shared/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shared/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog"
import { ReceiptDialog } from "@shared/components/payments/receipt-dialog"
import { EmptyState } from "@shared/components/ui/empty-state"
import { TablePagination } from "@shared/components/ui/pagination"
import { SortableHead, type SortDirection } from "@shared/components/ui/sortable-head"
import { refundPayment } from "@shared/actions/payments"

interface PaymentsTableProps {
  data: any[]
  receiptConfig: { gymName: string; address: string; phone: string }
}

type SortColumn = "date" | "amount"

const PAGE_SIZE = 8

export function PaymentsTable({ data, receiptConfig }: PaymentsTableProps) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [methodFilter, setMethodFilter] = useState<string>("ALL")
  const [receiptData, setReceiptData] = useState<any | null>(null)
  const [refundTarget, setRefundTarget] = useState<any | null>(null)
  const [isRefunding, setIsRefunding] = useState(false)
  const [page, setPage] = useState(1)
  const [sortColumn, setSortColumn] = useState<SortColumn | null>("date")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")

  const openRefund = (payment: any) => {
    setRefundTarget(payment)
  }

  const handleRefund = async () => {
    if (!refundTarget) return
    setIsRefunding(true)
    const result = await refundPayment(refundTarget.id)
    setIsRefunding(false)

    if (result.success) {
      toast.success(`Refunded ₹${refundTarget.amount.toLocaleString()} to ${refundTarget.member.fullName}`)
      setRefundTarget(null)
      router.refresh()
    } else {
      toast.error(result.error || "Failed to refund payment")
    }
  }

  const handleSort = (column: SortColumn) => {
    if (sortColumn !== column) {
      setSortColumn(column)
      setSortDirection("asc")
    } else if (sortDirection === "asc") {
      setSortDirection("desc")
    } else {
      setSortColumn(null)
      setSortDirection(null)
    }
    setPage(1)
  }

  const getMethodColor = (method: string) => {
    switch(method) {
      case 'UPI': return 'bg-purple-500/10 text-purple-500'
      case 'CARD': return 'bg-blue-500/10 text-blue-500'
      case 'BANK': return 'bg-amber-500/10 text-amber-500'
      default: return 'bg-emerald-500/10 text-emerald-500' // CASH
    }
  }

  const filteredData = useMemo(() => {
    const term = searchTerm.toLowerCase()
    let list = data.filter(p =>
      p.receiptNumber.toLowerCase().includes(term) ||
      p.member.fullName.toLowerCase().includes(term)
    )

    if (methodFilter !== "ALL") {
      list = list.filter((p) => p.paymentMethod === methodFilter)
    }

    if (sortColumn && sortDirection) {
      list = [...list].sort((a, b) => {
        if (sortColumn === "amount") return a.amount - b.amount
        return new Date(a.paymentDate).getTime() - new Date(b.paymentDate).getTime()
      })
      if (sortDirection === "desc") list.reverse()
    }

    return list
  }, [data, searchTerm, methodFilter, sortColumn, sortDirection])

  const pageCount = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const paginated = filteredData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No payments recorded yet"
        description="Collected payments and generated receipts will show up here."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)] md:flex-row">
        <div className="relative w-full md:w-96">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by receipt no or member name..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Select value={methodFilter} onValueChange={(v) => { setMethodFilter(v ?? "ALL"); setPage(1) }}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder="Method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Methods</SelectItem>
              <SelectItem value="CASH">Cash</SelectItem>
              <SelectItem value="UPI">UPI</SelectItem>
              <SelectItem value="CARD">Card</SelectItem>
              <SelectItem value="BANK">Bank</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Receipt No</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Plan</TableHead>
              <SortableHead label="Amount" column="amount" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <TableHead>Method</TableHead>
              <SortableHead label="Date" column="date" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center h-32 text-muted-foreground">
                  No payments match your filters.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((payment) => (
                <TableRow key={payment.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-mono text-xs font-medium">
                    {payment.receiptNumber}
                  </TableCell>
                  <TableCell className="font-medium text-sm">
                    {payment.member.fullName}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal">{payment.membershipPlan}</Badge>
                  </TableCell>
                  <TableCell className="font-semibold text-emerald-500">
                    ₹{payment.amount.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`${getMethodColor(payment.paymentMethod)} font-medium`}>
                      {payment.paymentMethod}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {format(new Date(payment.paymentDate), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        payment.status === 'PAID'
                          ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                          : payment.status === 'REFUNDED'
                          ? 'bg-muted text-muted-foreground'
                          : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'
                      }
                      variant="outline"
                    >
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" aria-label="Open payment actions" />}>
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2"
                          onClick={() => setReceiptData(payment)}
                        >
                          <Printer className="size-4 text-muted-foreground" /> Print Receipt
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="cursor-pointer text-destructive focus:text-destructive"
                          disabled={payment.status === 'REFUNDED'}
                          onClick={() => openRefund(payment)}
                        >
                          {payment.status === 'REFUNDED' ? 'Refunded' : 'Refund'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          page={currentPage}
          pageCount={pageCount}
          totalItems={filteredData.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      <ReceiptDialog
        open={!!receiptData}
        onOpenChange={(open) => !open && setReceiptData(null)}
        paymentData={receiptData}
        config={receiptConfig}
      />

      <Dialog open={!!refundTarget} onOpenChange={(open) => !open && setRefundTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          {refundTarget && (
            <>
              <DialogHeader>
                <DialogTitle>Refund this payment?</DialogTitle>
                <DialogDescription>
                  ₹{refundTarget.amount.toLocaleString()} paid by {refundTarget.member.fullName} will be marked as
                  refunded and added back to their pending balance. This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setRefundTarget(null)} disabled={isRefunding}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleRefund} disabled={isRefunding}>
                  {isRefunding && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Confirm Refund
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
