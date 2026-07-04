"use client"

import { useState } from "react"
import { MessageCircle } from "lucide-react"
import { SendMessageDialog } from "@shared/components/whatsapp/send-message-dialog"
import { WhatsAppDashboardCards } from "@shared/components/whatsapp/dashboard-cards"
import { TemplatesManager } from "@shared/components/whatsapp/templates-manager"
import { MessageHistory } from "@shared/components/whatsapp/message-history"
import { Separator } from "@shared/components/ui/separator"

interface WhatsAppClientPageProps {
  members: any[]
  templates: any[]
  logs: any[]
  dashboardData: {
    sentToday: number
    scheduled: number
    expiringMembers: any[]
    upcomingBirthdays: any[]
  }
}

export function WhatsAppClientPage({ members, templates, logs, dashboardData }: WhatsAppClientPageProps) {
  const [isSendOpen, setIsSendOpen] = useState(false)
  const [defaultTemplateBody, setDefaultTemplateBody] = useState("")
  const [defaultTemplateType, setDefaultTemplateType] = useState("CUSTOM")

  const handleSendWithTemplate = (body: string, type: string) => {
    setDefaultTemplateBody(body)
    setDefaultTemplateType(type)
    setIsSendOpen(true)
  }

  const handleDashboardSend = (templateType: string) => {
    setDefaultTemplateBody("")
    setDefaultTemplateType(templateType)
    setIsSendOpen(true)
  }

  return (
    <>
      {/* Dashboard Cards */}
      <WhatsAppDashboardCards
        {...dashboardData}
        onSendClick={handleDashboardSend}
      />

      <Separator />

      {/* Templates */}
      <TemplatesManager
        templates={templates}
        onUseTemplate={handleSendWithTemplate}
      />

      <Separator />

      {/* Message History */}
      <MessageHistory logs={logs} />

      {/* Global Send Dialog */}
      <SendMessageDialog
        open={isSendOpen}
        onOpenChange={setIsSendOpen}
        members={members}
        defaultTemplateBody={defaultTemplateBody}
        defaultTemplateType={defaultTemplateType}
      />

      {/* FAB */}
      <button
        onClick={() => { setDefaultTemplateBody(""); setDefaultTemplateType("CUSTOM"); setIsSendOpen(true) }}
        className="fixed bottom-8 right-8 z-50 size-16 rounded-full shadow-xl flex items-center justify-center bg-[#25D366] hover:bg-[#1ebe57] transition-all hover:scale-105"
        aria-label="Send WhatsApp Message"
      >
        <MessageCircle className="size-7 text-white" />
      </button>
    </>
  )
}
