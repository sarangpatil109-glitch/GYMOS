"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@shared/components/ui/card"
import { Input } from "@shared/components/ui/input"
import { Label } from "@shared/components/ui/label"
import { Button } from "@shared/components/ui/button"
import { Textarea } from "@shared/components/ui/textarea"
import { Send, Mail, Loader2, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import { sendCustomerEmail } from "@/app/actions/admin"

type Customer = {
  id: string
  gymName: string
  ownerName: string
  email: string
  licenseKey: string
  version: string
  hasZip: boolean
}

export function EmailComposer({ customers }: { customers: Customer[] }) {
  const [selectedId, setSelectedId] = useState(customers[0]?.id ?? "")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)

  const selected = useMemo(() => customers.find((c) => c.id === selectedId), [customers, selectedId])

  const handleSend = async () => {
    if (!selected) return
    if (!selected.hasZip) {
      toast.error("Generate the software ZIP for this customer before sending an email.")
      return
    }

    setLoading(true)
    const res = await sendCustomerEmail(selected.id, notes || undefined)
    setLoading(false)

    if (res.success) {
      toast.success(`Installation email sent to ${selected.email}`, {
        description: res.previewUrl ? "Dev mode: no SMTP configured, opening preview." : undefined,
        action: res.previewUrl
          ? { label: "View Preview", onClick: () => window.open(res.previewUrl, "_blank") }
          : undefined,
      })
      setNotes("")
    } else {
      toast.error(res.error || "Failed to send email")
    }
  }

  if (customers.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No customers yet. Create a gym first from the <strong>Create Gym</strong> page.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Compose Email</CardTitle>
          <CardDescription>Automatically populates with customer details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Select Customer</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.ownerName} - {c.gymName}{!c.hasZip ? " (no ZIP yet)" : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>To Address</Label>
            <Input value={selected?.email ?? ""} readOnly />
          </div>
          <div className="space-y-2">
            <Label>Subject</Label>
            <Input readOnly value={`Your GymOS Software for ${selected?.gymName ?? ""} is Ready for Download 🚀`} />
          </div>
          <div className="space-y-2">
            <Label>Additional Notes (Optional)</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add a personal message..."
              className="resize-none"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleSend} disabled={loading || !selected?.hasZip}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Send Installation Email
          </Button>
        </CardFooter>
      </Card>

      <Card className="bg-muted/30 border-dashed">
        <CardHeader>
          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center">
            <Mail className="mr-2 h-4 w-4" /> Live Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md bg-background p-6 space-y-4 text-sm shadow-sm">
            <div className="text-center mb-6">
              <h1 className="text-xl font-bold text-orange-600">GymOS</h1>
              <p className="text-muted-foreground">Premium Fitness Software</p>
            </div>

            <p>Hi <strong>{selected?.ownerName || "—"}</strong>,</p>
            <p>Great news! Your custom GymOS software for <strong>{selected?.gymName || "—"}</strong> is ready.</p>

            <div className="bg-muted p-4 rounded-md border text-center space-y-2 my-6">
              <p className="font-semibold">Your License Key</p>
              <div className="font-mono text-lg text-primary tracking-widest bg-background p-2 rounded border">
                {selected?.licenseKey || "—"}
              </div>
            </div>

            {notes && (
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-md p-3 text-orange-700 dark:text-orange-400">
                {notes}
              </div>
            )}

            <Button className="w-full" variant="outline" disabled>
              <ExternalLink className="mr-2 h-4 w-4" /> Download GymOS ZIP
            </Button>

            <div className="mt-6 space-y-2 pt-4 border-t">
              <h4 className="font-semibold">Installation Guide:</h4>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground ml-2">
                <li>Download and extract the ZIP</li>
                <li>Run <code>npm install</code></li>
                <li>Run <code>npx prisma generate</code> then <code>npx prisma db push</code></li>
                <li>Run <code>npm run dev</code> (or build &amp; start for production)</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
