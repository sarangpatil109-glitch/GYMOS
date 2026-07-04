"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@shared/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog"
import { Edit, Trash2, Loader2 } from "lucide-react"
import { MemberFormDialog } from "@shared/components/members/member-form-dialog"
import { deleteMember } from "@shared/actions/members"

interface MemberProfileActionsProps {
  member: {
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
  }
}

export function MemberProfileActions({ member }: MemberProfileActionsProps) {
  const router = useRouter()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)



  const handleDelete = async () => {
    setIsDeleting(true)
    const result = await deleteMember(member.id)
    setIsDeleting(false)

    if (result.success) {
      toast.success(`${member.fullName} was deleted`)
      router.push("/members")
    } else {
      toast.error(result.error || "Failed to delete member")
      setIsDeleteOpen(false)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <Button variant="outline" className="gap-2" onClick={() => setIsEditOpen(true)}>
          <Edit className="size-4" /> Edit
        </Button>
        <Button variant="destructive" className="gap-2" onClick={() => setIsDeleteOpen(true)}>
          <Trash2 className="size-4" /> Delete
        </Button>
      </div>

      <MemberFormDialog open={isEditOpen} onOpenChange={setIsEditOpen} member={member} />

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete {member.fullName}?</DialogTitle>
            <DialogDescription>
              This permanently removes the member along with their payment and attendance history. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
