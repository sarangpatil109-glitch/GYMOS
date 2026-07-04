"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Button } from "@shared/components/ui/button"
import { Badge } from "@shared/components/ui/badge"
import { Edit, Trash2, Plus, Send } from "lucide-react"
import { upsertTemplate, deleteTemplate } from "@shared/actions/whatsapp"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@shared/components/ui/dialog"
import { Input } from "@shared/components/ui/input"
import { Textarea } from "@shared/components/ui/textarea"
import { Label } from "@shared/components/ui/label"

interface Template { id: string; name: string; type: string; subject: string; body: string; isActive: boolean }

const TYPE_COLORS: Record<string, string> = {
  WELCOME: "bg-emerald-500/10 text-emerald-500",
  RENEWAL: "bg-blue-500/10 text-blue-500",
  PAYMENT: "bg-rose-500/10 text-rose-500",
  BIRTHDAY: "bg-violet-500/10 text-violet-500",
  CUSTOM: "bg-amber-500/10 text-amber-500",
}

interface TemplatesManagerProps {
  templates: Template[]
  onUseTemplate?: (body: string, type: string) => void
}

export function TemplatesManager({ templates, onUseTemplate }: TemplatesManagerProps) {
  const [editTarget, setEditTarget] = useState<Template | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState({ name: "", type: "CUSTOM", subject: "", body: "" })
  const [isSaving, setIsSaving] = useState(false)

  const openEdit = (t: Template) => {
    setEditTarget(t)
    setFormData({ name: t.name, type: t.type, subject: t.subject, body: t.body })
  }

  const openCreate = () => {
    setIsCreating(true)
    setFormData({ name: "", type: "CUSTOM", subject: "", body: "" })
  }

  const handleSave = async () => {
    setIsSaving(true)
    await upsertTemplate(editTarget ? { ...formData, id: editTarget.id } : formData)
    setIsSaving(false)
    setEditTarget(null)
    setIsCreating(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Message Templates</h3>
        <Button size="sm" onClick={openCreate} className="gap-2">
          <Plus className="size-4" /> New Template
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map(t => (
          <Card key={t.id} className="card-hover group">
            <CardHeader className="pb-2 flex flex-row items-start justify-between gap-2">
              <div className="flex flex-col gap-1 min-w-0">
                <CardTitle className="text-sm font-semibold truncate">{t.name}</CardTitle>
                <Badge variant="outline" className={`${TYPE_COLORS[t.type]} w-fit text-xs`}>{t.type}</Badge>
              </div>
              <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 shrink-0">
                <Button variant="ghost" size="icon" className="size-7" aria-label={`Edit ${t.name} template`} onClick={() => openEdit(t)}>
                  <Edit className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-destructive hover:text-destructive"
                  aria-label={`Delete ${t.name} template`}
                  onClick={() => deleteTemplate(t.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{t.body}</p>
              {onUseTemplate && (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full gap-2 text-xs"
                  onClick={() => onUseTemplate(t.body, t.type)}
                >
                  <Send className="size-3" /> Use Template
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit / Create Dialog */}
      <Dialog open={!!editTarget || isCreating} onOpenChange={(v) => { if (!v) { setEditTarget(null); setIsCreating(false) } }}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Edit Template" : "New Template"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Renewal Reminder" />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <select className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                  value={formData.type}
                  onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}
                >
                  <option value="WELCOME">Welcome</option>
                  <option value="RENEWAL">Renewal</option>
                  <option value="PAYMENT">Payment</option>
                  <option value="BIRTHDAY">Birthday</option>
                  <option value="CUSTOM">Custom</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Subject / Label</Label>
              <Input value={formData.subject} onChange={e => setFormData(p => ({ ...p, subject: e.target.value }))} placeholder="Short description" />
            </div>
            <div className="space-y-2">
              <Label>Body</Label>
              <Textarea
                className="min-h-[160px] font-mono text-xs resize-none"
                value={formData.body}
                onChange={e => setFormData(p => ({ ...p, body: e.target.value }))}
                placeholder="Use {{name}}, {{plan}}, {{expiry}}, {{amount}}, {{gymName}}"
              />
              <p className="text-xs text-muted-foreground">Variables: {"{{name}}"} {"{{plan}}"} {"{{expiry}}"} {"{{amount}}"} {"{{gymName}}"}</p>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => { setEditTarget(null); setIsCreating(false) }}>Cancel</Button>
              <Button onClick={handleSave} disabled={isSaving}>{isSaving ? "Saving..." : "Save Template"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
