"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@shared/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Button } from "@shared/components/ui/button"
import { Input } from "@shared/components/ui/input"
import { Label } from "@shared/components/ui/label"
import { Switch } from "@shared/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@shared/components/ui/select"
import { Textarea } from "@shared/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@shared/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@shared/components/ui/dialog"
import { useDemo } from "@shared/providers/demo-provider"
import { saveSettings, createStaff, deleteStaff, createBackup, activateLicense, restoreBackup } from "@shared/actions/settings"

type SettingsFormProps = {
  config: any
  staff: any[]
  backupHistory: any[]
  license: any
  systemInfo: any
}

export function SettingsForm({ config, staff, backupHistory, license, systemInfo }: SettingsFormProps) {
  const router = useRouter()
  const { withGuard } = useDemo()
  const [activeTab, setActiveTab] = useState("gym")
  const [formData, setFormData] = useState(config)
  const [licenseKey, setLicenseKey] = useState("")

  // Staff State
  const [isStaffDialogOpen, setIsStaffDialogOpen] = useState(false)
  const [newStaff, setNewStaff] = useState({ name: "", phone: "", email: "", role: "RECEPTION", password: "" })
  const [isSaving, setIsSaving] = useState(false)
  const [isCreatingStaff, setIsCreatingStaff] = useState(false)
  const [isBackingUp, setIsBackingUp] = useState(false)
  const [isActivating, setIsActivating] = useState(false)
  const [restoreTarget, setRestoreTarget] = useState<{ filename: string } | null>(null)
  const [isRestoring, setIsRestoring] = useState(false)

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }

  const handleSaveSettings = withGuard(async () => {
    setIsSaving(true)
    const result = await saveSettings(formData)
    setIsSaving(false)

    if (result.success) {
      toast.success("Settings saved")
      router.refresh()
    } else {
      toast.error(result.error || "Failed to save settings")
    }
  })

  const handleFileUpload = async (field: string, file: File | null) => {
    if (!file) return
    const uploadData = new FormData()
    uploadData.append("file", file)

    try {
      const res = await fetch("/api/upload", { method: "POST", body: uploadData })
      const data = await res.json()
      if (data.success) {
        handleInputChange(field, data.url)
        toast.success("File uploaded")
      } else {
        toast.error(data.error || "Failed to upload file")
      }
    } catch {
      toast.error("Failed to upload file")
    }
  }

  const handleCreateStaff = withGuard(async () => {
    setIsCreatingStaff(true)
    const result = await createStaff(newStaff)
    setIsCreatingStaff(false)

    if (result.success) {
      toast.success("Staff member added")
      setNewStaff({ name: "", phone: "", email: "", role: "RECEPTION", password: "" })
      setIsStaffDialogOpen(false)
      router.refresh()
    } else {
      toast.error(result.error || "Failed to create staff member")
    }
  })

  const handleDeleteStaff = withGuard(async (id: string) => {
    const result = await deleteStaff(id)
    if (result.success) {
      toast.success("Staff member removed")
      router.refresh()
    } else {
      toast.error(result.error || "Failed to delete staff member")
    }
  })

  const handleCreateBackup = withGuard(async () => {
    setIsBackingUp(true)
    const result = await createBackup()
    setIsBackingUp(false)

    if (result.success) {
      toast.success("Backup created successfully")
      router.refresh()
    } else {
      toast.error(result.error || "Failed to create backup")
    }
  })

  const handleActivateLicense = withGuard(async () => {
    if (!licenseKey.trim()) {
      toast.error("Enter a license key first")
      return
    }
    setIsActivating(true)
    const result = await activateLicense(licenseKey)
    setIsActivating(false)

    if (result.success) {
      toast.success(result.message || "License activated successfully")
      setLicenseKey("")
      router.refresh()
    } else {
      toast.error(result.message || "Activation failed")
    }
  })

  const handleRestoreBackup = withGuard(async () => {
    if (!restoreTarget) return
    setIsRestoring(true)
    const result = await restoreBackup(restoreTarget.filename)
    setIsRestoring(false)

    if (result.success) {
      toast.success("Backup restored successfully")
      setRestoreTarget(null)
      router.refresh()
    } else {
      toast.error(result.error || "Failed to restore backup")
    }
  })

  return (
    <div className="w-full">
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="grid w-full grid-cols-[260px_1fr] gap-6">
        <TabsList className="h-auto flex-col justify-start gap-1 rounded-2xl border border-border/70 bg-card p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)]">
          <TabsTrigger value="gym" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">Gym Information</TabsTrigger>
          <TabsTrigger value="branding" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">Branding</TabsTrigger>
          <TabsTrigger value="staff" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">Staff Management</TabsTrigger>
          <TabsTrigger value="backup" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">Backup & Restore</TabsTrigger>
          <TabsTrigger value="app" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">Application Settings</TabsTrigger>
          <TabsTrigger value="notifications" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">Notification Settings</TabsTrigger>
          <TabsTrigger value="whatsapp" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">WhatsApp Settings</TabsTrigger>
          <TabsTrigger value="demo" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">Demo Mode</TabsTrigger>
          <TabsTrigger value="license" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">License System</TabsTrigger>
          <TabsTrigger value="system" className="w-full justify-start rounded-lg px-3 py-2 font-medium data-active:bg-primary/10 data-active:text-primary">System Information</TabsTrigger>
        </TabsList>

        <div className="w-full max-w-4xl">
          {/* Gym Information */}
          <TabsContent value="gym">
            <Card>
              <CardHeader>
                <CardTitle>Gym Information</CardTitle>
                <CardDescription>Manage your gym&apos;s core details and public profile.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="gymName">Gym Name</Label>
                    <Input id="gymName" value={formData.gymName} onChange={(e) => handleInputChange("gymName", e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="ownerName">Owner Name</Label>
                    <Input id="ownerName" value={formData.ownerName} onChange={(e) => handleInputChange("ownerName", e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" value={formData.phone} onChange={(e) => handleInputChange("phone", e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" value={formData.email} onChange={(e) => handleInputChange("email", e.target.value)} />
                  </div>
                  <div className="grid gap-2 col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" value={formData.address} onChange={(e) => handleInputChange("address", e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="website">Website (Optional)</Label>
                    <Input id="website" value={formData.website} onChange={(e) => handleInputChange("website", e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="gstNumber">GST Number (Optional)</Label>
                    <Input id="gstNumber" value={formData.gstNumber} onChange={(e) => handleInputChange("gstNumber", e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="logo">Logo Upload</Label>
                    <Input id="logo" type="file" accept="image/*" onChange={(e) => handleFileUpload("logo", e.target.files?.[0] || null)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="favicon">Favicon Upload</Label>
                    <Input id="favicon" type="file" accept="image/*" onChange={(e) => handleFileUpload("favicon", e.target.files?.[0] || null)} />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveSettings} loading={isSaving}>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Branding */}
          <TabsContent value="branding">
            <Card>
              <CardHeader>
                <CardTitle>Branding</CardTitle>
                <CardDescription>Customize the look and feel of GymOS.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 max-w-sm">
                  <div className="grid gap-2">
                    <Label htmlFor="primaryColor">Primary Color</Label>
                    <Input id="primaryColor" type="color" value={formData.primaryColor} onChange={(e) => handleInputChange("primaryColor", e.target.value)} className="h-10 w-full" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Sidebar Style</Label>
                    <Select value={formData.sidebarStyle} onValueChange={(val) => handleInputChange("sidebarStyle", val)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select style" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dark">Dark Theme</SelectItem>
                        <SelectItem value="light">Light Theme</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveSettings} loading={isSaving}>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Staff Management */}
          <TabsContent value="staff">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Staff Management</CardTitle>
                  <CardDescription>Manage staff roles and access levels.</CardDescription>
                </div>
                <Dialog open={isStaffDialogOpen} onOpenChange={setIsStaffDialogOpen}>
                  <DialogTrigger render={<Button />}>
                    Add Staff Member
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Staff Member</DialogTitle>
                      <DialogDescription>Create a new staff account.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label>Name</Label>
                        <Input value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Phone</Label>
                        <Input value={newStaff.phone} onChange={e => setNewStaff({...newStaff, phone: e.target.value})} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Email</Label>
                        <Input value={newStaff.email} type="email" onChange={e => setNewStaff({...newStaff, email: e.target.value})} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Role</Label>
                        <Select value={newStaff.role} onValueChange={val => setNewStaff({...newStaff, role: val || "RECEPTION"})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="OWNER">Owner</SelectItem>
                            <SelectItem value="MANAGER">Manager</SelectItem>
                            <SelectItem value="RECEPTION">Reception</SelectItem>
                            <SelectItem value="TRAINER">Trainer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label>Password</Label>
                        <Input value={newStaff.password} type="password" onChange={e => setNewStaff({...newStaff, password: e.target.value})} />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateStaff} loading={isCreatingStaff}>Create Account</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staff.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">{member.name}</TableCell>
                        <TableCell>{member.role}</TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell>{member.status}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteStaff(member.id)}>Delete</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {staff.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No staff members found.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Backup & Restore */}
          <TabsContent value="backup">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Backup & Restore</CardTitle>
                  <CardDescription>Secure your data with manual backups.</CardDescription>
                </div>
                <Button onClick={handleCreateBackup} disabled={isBackingUp}>
                  {isBackingUp && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Create Backup
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Filename</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {backupHistory.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
                        <TableCell>{log.filename}</TableCell>
                        <TableCell>{(log.size / 1024).toFixed(2)} KB</TableCell>
                        <TableCell>{log.status}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={log.status !== "SUCCESS"}
                            onClick={() => setRestoreTarget({ filename: log.filename })}
                          >
                            Restore
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={log.status !== "SUCCESS"}
                            nativeButton={false}
                            render={<a href={`/api/backup/${log.filename}`} download />}
                          >
                            Download
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {backupHistory.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No backups found.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Dialog open={!!restoreTarget} onOpenChange={(open) => !open && setRestoreTarget(null)}>
              <DialogContent className="sm:max-w-sm">
                {restoreTarget && (
                  <>
                    <DialogHeader>
                      <DialogTitle>Restore this backup?</DialogTitle>
                      <DialogDescription>
                        This replaces all current members, payments, and attendance records with the contents of{" "}
                        <span className="font-mono">{restoreTarget.filename}</span>. This cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setRestoreTarget(null)} disabled={isRestoring}>
                        Cancel
                      </Button>
                      <Button variant="destructive" onClick={handleRestoreBackup} disabled={isRestoring}>
                        {isRestoring && <Loader2 className="mr-2 size-4 animate-spin" />}
                        Restore &amp; Overwrite
                      </Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Application Settings */}
          <TabsContent value="app">
            <Card>
              <CardHeader>
                <CardTitle>Application Settings</CardTitle>
                <CardDescription>Regional and formatting preferences.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 max-w-md">
                <div className="grid gap-2">
                  <Label>Currency</Label>
                  <Select value={formData.currency} onValueChange={(val) => handleInputChange("currency", val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">INR (₹)</SelectItem>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Date Format</Label>
                  <Select value={formData.dateFormat} onValueChange={(val) => handleInputChange("dateFormat", val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Time Format</Label>
                  <Select value={formData.timeFormat} onValueChange={(val) => handleInputChange("timeFormat", val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12h">12-hour (AM/PM)</SelectItem>
                      <SelectItem value="24h">24-hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Timezone</Label>
                  <Input value={formData.timezone} onChange={(e) => handleInputChange("timezone", e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label>Language</Label>
                  <Select value={formData.language} onValueChange={(val) => handleInputChange("language", val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="hi">Hindi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveSettings} loading={isSaving}>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
                <CardDescription>Configure automated alerts and reminders.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 max-w-md">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Membership Reminder</Label>
                    <p className="text-sm text-muted-foreground">Remind members before expiry.</p>
                  </div>
                  <Switch checked={formData.membershipReminderEnabled} onCheckedChange={(val) => handleInputChange("membershipReminderEnabled", val)} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Birthday Reminder</Label>
                    <p className="text-sm text-muted-foreground">Send automated birthday wishes.</p>
                  </div>
                  <Switch checked={formData.birthdayReminderEnabled} onCheckedChange={(val) => handleInputChange("birthdayReminderEnabled", val)} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Payment Reminder</Label>
                    <p className="text-sm text-muted-foreground">Remind members about pending dues.</p>
                  </div>
                  <Switch checked={formData.paymentReminderEnabled} onCheckedChange={(val) => handleInputChange("paymentReminderEnabled", val)} />
                </div>
                <div className="grid gap-2 pt-4">
                  <Label>Reminder Days</Label>
                  <p className="text-sm text-muted-foreground">Days before expiry to send reminder.</p>
                  <Input type="number" value={formData.reminderDays} onChange={(e) => handleInputChange("reminderDays", parseInt(e.target.value) || 0)} />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveSettings} loading={isSaving}>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* WhatsApp Settings */}
          <TabsContent value="whatsapp">
            <Card>
              <CardHeader>
                <CardTitle>WhatsApp Settings</CardTitle>
                <CardDescription>Configure WhatsApp integration for automated messaging.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 max-w-md">
                <div className="grid gap-2">
                  <Label>Business Number</Label>
                  <Input value={formData.whatsappNumber} onChange={(e) => handleInputChange("whatsappNumber", e.target.value)} placeholder="e.g. 9876543210" />
                </div>
                <div className="grid gap-2">
                  <Label>Default Country Code</Label>
                  <Input value={formData.whatsappCountryCode} onChange={(e) => handleInputChange("whatsappCountryCode", e.target.value)} placeholder="+91" />
                </div>
                <div className="grid gap-2">
                  <Label>Message Signature</Label>
                  <Textarea value={formData.messageSignature} onChange={(e) => handleInputChange("messageSignature", e.target.value)} placeholder="Thanks, GymOS Team" rows={3} />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveSettings} loading={isSaving}>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Demo Mode */}
          <TabsContent value="demo">
            <Card>
              <CardHeader>
                <CardTitle>Demo Mode</CardTitle>
                <CardDescription>Enable or disable presentation mode.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 max-w-md">
                <div className="flex items-center justify-between rounded-xl border border-border/70 p-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Demo Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      When enabled, save operations will trigger the activation popup instead of modifying the database.
                    </p>
                  </div>
                  <Switch checked={formData.isDemoMode} onCheckedChange={(val) => handleInputChange("isDemoMode", val)} />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveSettings} loading={isSaving}>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* License System */}
          <TabsContent value="license">
            <Card>
              <CardHeader>
                <CardTitle>License System</CardTitle>
                <CardDescription>Manage your GymOS installation license.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">License Status</p>
                    <p className={`text-lg font-bold ${license.status === 'ACTIVE' ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {license.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Current Version</p>
                    <p className="text-lg">{license.currentVersion}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Activation Date</p>
                    <p className="text-md">{license.activationDate ? new Date(license.activationDate).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Expiry Date</p>
                    <p className="text-md">{license.expiryDate ? new Date(license.expiryDate).toLocaleDateString() : 'Never'}</p>
                  </div>
                </div>

                <div className="pt-6 border-t">
                  <Label>Activate New License</Label>
                  <div className="flex gap-2 mt-2 max-w-md">
                    <Input placeholder="Enter License Key" value={licenseKey} onChange={e => setLicenseKey(e.target.value)} />
                    <Button onClick={handleActivateLicense} loading={isActivating}>Activate</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Information */}
          <TabsContent value="system">
            <Card>
              <CardHeader>
                <CardTitle>System Information</CardTitle>
                <CardDescription>Current health and statistics of GymOS.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">Application Status</span>
                    <span className="font-medium text-emerald-500 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      {systemInfo.status}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">GymOS Version</span>
                    <span className="font-medium">{systemInfo.version}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">Database Type</span>
                    <span className="font-medium">{systemInfo.dbType}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">Total Members</span>
                    <span className="font-medium">{systemInfo.memberCount}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">Total Payments</span>
                    <span className="font-medium">{systemInfo.paymentCount}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">Total Backups</span>
                    <span className="font-medium">{systemInfo.backupCount}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">Last Backup</span>
                    <span className="font-medium">
                      {systemInfo.lastBackup ? new Date(systemInfo.lastBackup).toLocaleString() : 'Never'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
