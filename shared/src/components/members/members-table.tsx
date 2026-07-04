"use client"

import { useMemo, useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@shared/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@shared/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@shared/components/ui/avatar"
import { Badge } from "@shared/components/ui/badge"
import { Button } from "@shared/components/ui/button"
import { Input } from "@shared/components/ui/input"
import { EmptyState } from "@shared/components/ui/empty-state"
import { TablePagination } from "@shared/components/ui/pagination"
import { SortableHead, type SortDirection } from "@shared/components/ui/sortable-head"
import { MemberFormDialog } from "@shared/components/members/member-form-dialog"
import { CollectPaymentDialog } from "@shared/components/payments/collect-payment-dialog"
import { MoreHorizontal, Edit, Trash2, Eye, Calendar, CreditCard, Search, Users } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { deleteMember } from "@shared/actions/members"
import { useRouter } from "next/navigation"

interface Member {
  id: string
  fullName: string
  phone: string
  email?: string | null
  gender?: string | null
  address?: string | null
  membershipPlan: string
  membershipStart: Date
  membershipExpiry: Date
  amountPaid: number
  paymentStatus: string
  status: string
  photo?: string | null
}

interface MembersTableProps {
  data: Member[]
  initialQuery?: string
}

type SortColumn = "name" | "expiry"

const PAGE_SIZE = 8

export function MembersTable({ data, initialQuery = "" }: MembersTableProps) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState(initialQuery)
  const [page, setPage] = useState(1)
  const [sortColumn, setSortColumn] = useState<SortColumn | null>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>(null)
  const [editingMember, setEditingMember] = useState<Member | null>(null)
  const [payingMember, setPayingMember] = useState<Member | null>(null)

  const openEdit = (member: Member) => {
    setEditingMember(member)
  }

  const openAddPayment = (member: Member) => {
    setPayingMember(member)
  }

  const handleDelete = async (id: string) => {
    setDeleting(id)
    await deleteMember(id)
    setDeleting(null)
    router.refresh()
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

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    const list = term
      ? data.filter(
          (m) => m.fullName.toLowerCase().includes(term) || m.phone.includes(term)
        )
      : data

    if (!sortColumn || !sortDirection) return list

    const sorted = [...list].sort((a, b) => {
      if (sortColumn === "name") return a.fullName.localeCompare(b.fullName)
      return new Date(a.membershipExpiry).getTime() - new Date(b.membershipExpiry).getTime()
    })
    return sortDirection === "asc" ? sorted : sorted.reverse()
  }, [data, searchTerm, sortColumn, sortDirection])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Your gym has no members yet"
        description="Add your first member to start tracking memberships, attendance, and payments."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full md:w-96">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search members by name or phone..."
          className="pl-9"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setPage(1)
          }}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <SortableHead label="Member" column="name" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <TableHead>Contact</TableHead>
              <TableHead>Plan</TableHead>
              <SortableHead label="Expiry" column="expiry" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  No members match &quot;{searchTerm}&quot;.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((member) => (
                <TableRow key={member.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="flex items-center gap-3 py-3">
                    <Avatar className="size-10 border border-border">
                      <AvatarImage src={member.photo || ""} />
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {member.fullName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">{member.fullName}</span>
                      <span className="text-xs text-muted-foreground">ID: {member.id.slice(-6).toUpperCase()}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-sm">{member.phone}</div>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline" className="w-fit font-normal">
                      {member.membershipPlan}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <span className="text-xs text-muted-foreground flex items-center gap-1 whitespace-nowrap">
                      <Calendar className="size-3" />
                      {format(new Date(member.membershipExpiry), "MMM d, yyyy")}
                    </span>
                  </TableCell>

                  <TableCell>
                    <Badge
                      className={member.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20' : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'}
                      variant="outline"
                    >
                      {member.status}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge
                      className={member.paymentStatus === 'PAID' ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20' : 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'}
                      variant="outline"
                    >
                      {member.paymentStatus}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" aria-label="Open member actions" />}>
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem render={<Link href={`/members/${member.id}`} className="cursor-pointer flex items-center" />}>
                          <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer flex items-center" onClick={() => openEdit(member)}>
                          <Edit className="mr-2 h-4 w-4 text-muted-foreground" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer flex items-center" onClick={() => openAddPayment(member)}>
                          <CreditCard className="mr-2 h-4 w-4 text-muted-foreground" /> Add Payment
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          className="cursor-pointer flex items-center"
                          disabled={deleting === member.id}
                          onClick={() => handleDelete(member.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {deleting === member.id ? "Deleting..." : "Delete"}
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
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      {editingMember && (
        <MemberFormDialog
          open={!!editingMember}
          onOpenChange={(open) => !open && setEditingMember(null)}
          member={editingMember}
        />
      )}

      {payingMember && (
        <CollectPaymentDialog
          open={!!payingMember}
          onOpenChange={(open) => !open && setPayingMember(null)}
          members={data}
          defaultMemberId={payingMember.id}
        />
      )}
    </div>
  )
}
