"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@shared/components/ui/table"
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
import { Button } from "@shared/components/ui/button"
import { Badge } from "@shared/components/ui/badge"
import { Input } from "@shared/components/ui/input"
import { Label } from "@shared/components/ui/label"
import { Textarea } from "@shared/components/ui/textarea"
import { Checkbox } from "@shared/components/ui/checkbox"
import {
  MoreHorizontal,
  Search,
  Settings,
  Download,
  Mail,
  Ban,
  CheckCircle2,
  Trash2,
  Box,
  Eye,
  Loader2,
  ExternalLink,
} from "lucide-react"
import {
  deleteGym,
  regenerateZip,
  sendCustomerEmail,
  toggleGymStatus,
  updateGym,
} from "@/app/actions/admin"

type Gym = {
  id: string
  gymName: string
  ownerName: string
  phone: string
  email: string
  address?: string | null
  website?: string | null
  gstNumber?: string | null
  logoUrl?: string | null
  primaryColor: string
  licenseKey: string
  version: string
  isDemoMode: boolean
  status: string
  createdAt: string | Date
  generatedZips: { id: string; filename: string; createdAt: string | Date }[]
}

type DialogType = "view" | "edit" | "email" | "delete" | "status" | null

export function CustomersTable({ data }: { data: Gym[] }) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Gym | null>(null)
  const [dialogType, setDialogType] = useState<DialogType>(null)
  const [generatingId, setGeneratingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const filteredData = data.filter((gym) =>
    gym.gymName.toLowerCase().includes(search.toLowerCase()) ||
    gym.ownerName.toLowerCase().includes(search.toLowerCase()) ||
    gym.licenseKey.toLowerCase().includes(search.toLowerCase())
  )

  const openDialog = (gym: Gym, type: DialogType) => {
    setSelected(gym)
    setDialogType(type)
  }

  const closeDialog = () => {
    setDialogType(null)
    setSelected(null)
  }

  const handleGenerate = async (gym: Gym) => {
    setGeneratingId(gym.id)
    const res = await regenerateZip(gym.id)
    setGeneratingId(null)
    if (res.success) {
      toast.success(`Software generated for ${gym.gymName}`)
      router.refresh()
    } else {
      toast.error(res.error || "Failed to generate software")
    }
  }

  const handleToggleStatus = () => {
    if (!selected) return
    startTransition(async () => {
      const res = await toggleGymStatus(selected.id)
      if (res.success) {
        toast.success(`${selected.gymName} ${res.status === "ACTIVE" ? "reactivated" : "deactivated"}`)
        closeDialog()
        router.refresh()
      } else {
        toast.error(res.error || "Failed to update status")
      }
    })
  }

  const handleDelete = () => {
    if (!selected) return
    startTransition(async () => {
      const res = await deleteGym(selected.id)
      if (res.success) {
        toast.success(`${selected.gymName} deleted`)
        closeDialog()
        router.refresh()
      } else {
        toast.error(res.error || "Failed to delete customer")
      }
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search gyms, owners, licenses..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Gym Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>License</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No customers found.
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((gym) => (
                <TableRow key={gym.id}>
                  <TableCell>
                    <div className="font-medium">{gym.gymName}</div>
                    <div className="text-xs text-muted-foreground">{gym.ownerName}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{gym.phone}</div>
                    <div className="text-xs text-muted-foreground">{gym.email}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-xs">{gym.licenseKey}</Badge>
                    {gym.isDemoMode && (
                      <Badge variant="secondary" className="ml-2 text-[10px]">DEMO</Badge>
                    )}
                  </TableCell>
                  <TableCell>v{gym.version}</TableCell>
                  <TableCell>{format(new Date(gym.createdAt), "MMM d, yyyy")}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        gym.status === "ACTIVE"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-rose-500/10 text-rose-500"
                      }
                    >
                      {gym.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" />}>
                        <span className="sr-only">Open menu</span>
                        {generatingId === gym.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <MoreHorizontal className="h-4 w-4" />
                        )}
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem className="cursor-pointer" onClick={() => openDialog(gym, "view")}>
                          <Eye className="mr-2 h-4 w-4" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer" onClick={() => openDialog(gym, "edit")}>
                          <Settings className="mr-2 h-4 w-4" /> Edit Config
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="cursor-pointer text-orange-600 focus:text-orange-600 focus:bg-orange-600/10"
                          onClick={() => handleGenerate(gym)}
                          disabled={generatingId === gym.id}
                        >
                          <Box className="mr-2 h-4 w-4" /> Generate Software
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer"
                          disabled={gym.generatedZips.length === 0}
                          {...(gym.generatedZips.length > 0
                            ? { render: <a href={`/uploads/software/${gym.generatedZips[0].filename}`} download /> }
                            : {})}
                        >
                          <Download className="mr-2 h-4 w-4" /> Download ZIP
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer"
                          disabled={gym.generatedZips.length === 0}
                          onClick={() => openDialog(gym, "email")}
                        >
                          <Mail className="mr-2 h-4 w-4" /> Send Email
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="cursor-pointer" onClick={() => openDialog(gym, "status")}>
                          {gym.status === "ACTIVE" ? (
                            <>
                              <Ban className="mr-2 h-4 w-4" /> Deactivate
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="mr-2 h-4 w-4" /> Reactivate
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          className="cursor-pointer"
                          onClick={() => openDialog(gym, "delete")}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* View Details */}
      <Dialog open={dialogType === "view"} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.gymName}</DialogTitle>
                <DialogDescription>Full customer & license details.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-y-3 text-sm py-2">
                <div className="text-muted-foreground">Owner</div>
                <div className="text-right font-medium">{selected.ownerName}</div>
                <div className="text-muted-foreground">Phone</div>
                <div className="text-right font-medium">{selected.phone}</div>
                <div className="text-muted-foreground">Email</div>
                <div className="text-right font-medium">{selected.email}</div>
                <div className="text-muted-foreground">Address</div>
                <div className="text-right font-medium">{selected.address || "—"}</div>
                <div className="text-muted-foreground">Website</div>
                <div className="text-right font-medium">{selected.website || "—"}</div>
                <div className="text-muted-foreground">GST Number</div>
                <div className="text-right font-medium">{selected.gstNumber || "—"}</div>
                <div className="text-muted-foreground">License Key</div>
                <div className="text-right font-mono font-bold text-primary">{selected.licenseKey}</div>
                <div className="text-muted-foreground">Version</div>
                <div className="text-right font-medium">v{selected.version}</div>
                <div className="text-muted-foreground">Demo Mode</div>
                <div className="text-right font-medium">{selected.isDemoMode ? "Enabled" : "Disabled"}</div>
                <div className="text-muted-foreground">Generated ZIPs</div>
                <div className="text-right font-medium">{selected.generatedZips.length}</div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Config */}
      {selected && dialogType === "edit" && (
        <EditGymDialog
          gym={selected}
          open={dialogType === "edit"}
          onOpenChange={(open) => !open && closeDialog()}
          onSaved={() => {
            closeDialog()
            router.refresh()
          }}
        />
      )}

      {/* Send Email */}
      {selected && dialogType === "email" && (
        <SendEmailDialog
          gym={selected}
          open={dialogType === "email"}
          onOpenChange={(open) => !open && closeDialog()}
        />
      )}

      {/* Deactivate / Reactivate confirm */}
      <Dialog open={dialogType === "status"} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-sm">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {selected.status === "ACTIVE" ? "Deactivate" : "Reactivate"} {selected.gymName}?
                </DialogTitle>
                <DialogDescription>
                  {selected.status === "ACTIVE"
                    ? "The customer's license will be marked deactivated. This doesn't delete their data or files."
                    : "This will restore the customer's active status."}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={closeDialog} disabled={isPending}>Cancel</Button>
                <Button
                  variant={selected.status === "ACTIVE" ? "destructive" : "default"}
                  onClick={handleToggleStatus}
                  disabled={isPending}
                >
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirm
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={dialogType === "delete"} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-sm">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Delete {selected.gymName}?</DialogTitle>
                <DialogDescription>
                  This permanently deletes the customer record and all generated ZIP files. This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={closeDialog} disabled={isPending}>Cancel</Button>
                <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Delete Permanently
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function EditGymDialog({
  gym,
  open,
  onOpenChange,
  onSaved,
}: {
  gym: Gym
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const [form, setForm] = useState({
    gymName: gym.gymName,
    ownerName: gym.ownerName,
    phone: gym.phone,
    email: gym.email,
    address: gym.address || "",
    website: gym.website || "",
    gstNumber: gym.gstNumber || "",
    primaryColor: gym.primaryColor,
    isDemoMode: gym.isDemoMode,
  })
  const [saving, setSaving] = useState(false)

  const update = (field: string, value: any) => setForm((prev) => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    const res = await updateGym(gym.id, form)
    setSaving(false)
    if (res.success) {
      toast.success("Customer updated")
      onSaved()
    } else {
      toast.error(res.error || "Failed to update customer")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {gym.gymName}</DialogTitle>
          <DialogDescription>Update customer details. Regenerate software after saving to apply changes to the ZIP.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="space-y-2">
            <Label>Gym Name</Label>
            <Input value={form.gymName} onChange={(e) => update("gymName", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Owner Name</Label>
            <Input value={form.ownerName} onChange={(e) => update("ownerName", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={form.email} onChange={(e) => update("email", e.target.value)} />
          </div>
          <div className="space-y-2 col-span-2">
            <Label>Address</Label>
            <Input value={form.address} onChange={(e) => update("address", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Website</Label>
            <Input value={form.website} onChange={(e) => update("website", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>GST Number</Label>
            <Input value={form.gstNumber} onChange={(e) => update("gstNumber", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Primary Color</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.primaryColor}
              onChange={(e) => update("primaryColor", e.target.value)}
            >
              <option value="orange">Orange</option>
              <option value="blue">Blue</option>
              <option value="emerald">Emerald</option>
              <option value="rose">Rose</option>
              <option value="violet">Violet</option>
            </select>
          </div>
          <div className="flex items-center space-x-2 pt-6">
            <Checkbox
              id="edit-demo-mode"
              checked={form.isDemoMode}
              onCheckedChange={(checked) => update("isDemoMode", checked)}
            />
            <label htmlFor="edit-demo-mode" className="text-sm font-medium">Demo Mode Enabled</label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SendEmailDialog({
  gym,
  open,
  onOpenChange,
}: {
  gym: Gym
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [notes, setNotes] = useState("")
  const [sending, setSending] = useState(false)

  const handleSend = async () => {
    setSending(true)
    const res = await sendCustomerEmail(gym.id, notes || undefined)
    setSending(false)
    if (res.success) {
      toast.success(`Installation email sent to ${gym.email}`, {
        description: res.previewUrl ? "Dev mode: no SMTP configured, opening preview." : undefined,
        action: res.previewUrl
          ? { label: "View Preview", onClick: () => window.open(res.previewUrl, "_blank") }
          : undefined,
      })
      onOpenChange(false)
      setNotes("")
    } else {
      toast.error(res.error || "Failed to send email")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send Installation Email</DialogTitle>
          <DialogDescription>
            Sends the download link, license key, and setup guide to <strong>{gym.email}</strong>.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label>Additional Notes (Optional)</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add a personal message..."
            className="resize-none"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>Cancel</Button>
          <Button onClick={handleSend} disabled={sending}>
            {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ExternalLink className="mr-2 h-4 w-4" />}
            Send Email
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
