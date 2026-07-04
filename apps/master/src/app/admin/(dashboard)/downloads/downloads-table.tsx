"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { toast } from "sonner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@shared/components/ui/table"
import { Button } from "@shared/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog"
import { Download, Trash2, RotateCw, Loader2 } from "lucide-react"
import { deleteZip, regenerateZip } from "@/app/actions/admin"

type Zip = {
  id: string
  filename: string
  version: string
  sizeBytes: number
  createdAt: string | Date
  customerGymId: string
  gymName: string
}

export function DownloadsTable({ zips }: { zips: Zip[] }) {
  const router = useRouter()
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Zip | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleRegenerate = async (zip: Zip) => {
    setRegeneratingId(zip.id)
    const res = await regenerateZip(zip.customerGymId)
    setRegeneratingId(null)
    if (res.success) {
      toast.success(`New ZIP generated for ${zip.gymName}`)
      router.refresh()
    } else {
      toast.error(res.error || "Failed to regenerate ZIP")
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const res = await deleteZip(deleteTarget.id)
    setDeleting(false)
    if (res.success) {
      toast.success("ZIP deleted")
      setDeleteTarget(null)
      router.refresh()
    } else {
      toast.error(res.error || "Failed to delete ZIP")
    }
  }

  return (
    <>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Gym Name</TableHead>
              <TableHead>Filename</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Generated Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {zips.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No generated software found.
                </TableCell>
              </TableRow>
            ) : (
              zips.map((zip) => (
                <TableRow key={zip.id}>
                  <TableCell className="font-medium">{zip.gymName}</TableCell>
                  <TableCell className="font-mono text-xs">{zip.filename}</TableCell>
                  <TableCell>v{zip.version}</TableCell>
                  <TableCell>{(zip.sizeBytes / (1024 * 1024)).toFixed(2)} MB</TableCell>
                  <TableCell>{format(new Date(zip.createdAt), "MMM d, yyyy HH:mm")}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="outline" size="sm" nativeButton={false} render={<a href={`/uploads/software/${zip.filename}`} download />}>
                        <Download className="mr-2 h-4 w-4" /> Download
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-orange-600"
                        disabled={regeneratingId === zip.id}
                        onClick={() => handleRegenerate(zip)}
                      >
                        {regeneratingId === zip.id ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <RotateCw className="mr-2 h-4 w-4" />
                        )}
                        Regenerate
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => setDeleteTarget(zip)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          {deleteTarget && (
            <>
              <DialogHeader>
                <DialogTitle>Delete this ZIP?</DialogTitle>
                <DialogDescription>
                  <span className="font-mono text-xs">{deleteTarget.filename}</span> will be permanently removed from disk.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</Button>
                <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                  {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Delete
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
