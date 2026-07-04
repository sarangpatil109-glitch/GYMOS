"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@shared/components/ui/dialog"
import { Button } from "@shared/components/ui/button"
import { Label } from "@shared/components/ui/label"
import { Textarea } from "@shared/components/ui/textarea"
import { MessagePreview } from "@shared/components/whatsapp/message-preview"
import { prepareMessage } from "@shared/actions/whatsapp"
import { ExternalLink, Send } from "lucide-react"

interface SendMessageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  members: any[]
  defaultTemplateBody?: string
  defaultTemplateType?: string
}

export function SendMessageDialog({ open, onOpenChange, members, defaultTemplateBody, defaultTemplateType }: SendMessageDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [deepLink, setDeepLink] = useState<string | null>(null)
  const [previewMember, setPreviewMember] = useState<any | null>(null)

  const { register, handleSubmit, watch, reset, setValue } = useForm({
    defaultValues: {
      memberId: "",
      templateType: defaultTemplateType || "CUSTOM",
      customBody: defaultTemplateBody || "",
    }
  })

  const watchedBody = watch("customBody")
  const watchedMemberId = watch("memberId")

  useEffect(() => {
    const m = members.find(m => m.id === watchedMemberId)
    setPreviewMember(m || null)
    setDeepLink(null)
  }, [watchedMemberId, members])

  useEffect(() => {
    if (defaultTemplateBody) setValue("customBody", defaultTemplateBody)
    if (defaultTemplateType) setValue("templateType", defaultTemplateType)
  }, [defaultTemplateBody, defaultTemplateType, setValue])

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    const result = await prepareMessage(data.memberId, data.templateType, data.customBody)
    setIsLoading(false)

    if (result.success && result.deepLink) {
      setDeepLink(result.deepLink)
    }
  }

  const handleOpenWhatsApp = () => {
    if (deepLink) window.open(deepLink, "_blank")
    onOpenChange(false)
    reset()
    setDeepLink(null)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) { reset(); setDeepLink(null) } }}>
        <DialogContent className="sm:max-w-[780px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Send WhatsApp Message</DialogTitle>
            <DialogDescription>Select a member, customise the message, preview it, then open WhatsApp.</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {/* Left — form */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <div className="space-y-2">
                <Label>Member *</Label>
                <select className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15" {...register("memberId", { required: true })}>
                  <option value="">-- Select Member --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.fullName} ({m.phone})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label>Message Type</Label>
                <select className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-1 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15" {...register("templateType")}>
                  <option value="WELCOME">Welcome</option>
                  <option value="RENEWAL">Renewal Reminder</option>
                  <option value="PAYMENT">Payment Reminder</option>
                  <option value="BIRTHDAY">Birthday Wish</option>
                  <option value="CUSTOM">Custom Message</option>
                </select>
              </div>

              <div className="space-y-2 flex-1">
                <Label>Message Body</Label>
                <Textarea
                  className="min-h-[180px] resize-none font-mono text-xs"
                  placeholder="Type your message here. Use {{name}}, {{plan}}, {{expiry}}, {{amount}}, {{gymName}} as variables."
                  {...register("customBody")}
                />
                <p className="text-xs text-muted-foreground">Variables: {"{{name}}"} {"{{plan}}"} {"{{expiry}}"} {"{{amount}}"} {"{{gymName}}"}</p>
              </div>

              <div className="flex flex-col gap-2">
                {!deepLink ? (
                  <Button type="submit" disabled={isLoading} className="gap-2">
                    <Send className="size-4" />
                    {isLoading ? "Preparing..." : "Prepare & Preview"}
                  </Button>
                ) : (
                  <Button type="button" onClick={handleOpenWhatsApp} className="gap-2 bg-[#25D366] hover:bg-[#1ebe57] text-white">
                    <ExternalLink className="size-4" />
                    Open in WhatsApp
                  </Button>
                )}
              </div>
            </form>

            {/* Right — preview */}
            <div className="flex items-start justify-center pt-2">
              <MessagePreview
                body={watchedBody || "Your message will appear here..."}
                recipientName={previewMember?.fullName}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
