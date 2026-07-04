"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@shared/components/ui/card"
import { Input } from "@shared/components/ui/input"
import { Label } from "@shared/components/ui/label"
import { Button } from "@shared/components/ui/button"
import { Save, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { saveAdminSettings } from "@/app/actions/admin"

type Settings = {
  businessName: string
  supportEmail: string
  supportWhatsApp: string
  currency: string
  demoPrice: number
  defaultTheme: string
}

export function SettingsForm({ initial }: { initial: Settings }) {
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)

  const update = (field: keyof Settings, value: string | number) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    const res = await saveAdminSettings(form)
    setSaving(false)
    if (res.success) {
      toast.success("Settings saved")
    } else {
      toast.error(res.error || "Failed to save settings")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Business Configuration</CardTitle>
        <CardDescription>Default values used across generated GymOS instances.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Business Name</Label>
            <Input value={form.businessName} onChange={(e) => update("businessName", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Support Email</Label>
            <Input value={form.supportEmail} onChange={(e) => update("supportEmail", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Support WhatsApp</Label>
            <Input value={form.supportWhatsApp} onChange={(e) => update("supportWhatsApp", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Default Currency</Label>
            <Input value={form.currency} onChange={(e) => update("currency", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Demo Offer Price</Label>
            <Input
              type="number"
              value={form.demoPrice}
              onChange={(e) => update("demoPrice", Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label>Default Theme Color</Label>
            <Input value={form.defaultTheme} onChange={(e) => update("defaultTheme", e.target.value)} />
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t bg-muted/20 mt-4 p-4">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Settings
        </Button>
      </CardFooter>
    </Card>
  )
}
