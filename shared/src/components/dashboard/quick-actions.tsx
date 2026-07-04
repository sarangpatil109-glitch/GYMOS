"use client"

import { useRouter } from "next/navigation"
import { Button } from "@shared/components/ui/button"
import { UserPlus, CreditCard, CalendarCheck, MessageCircle } from "lucide-react"
import { SectionTitle } from "./section-title"
import { motion } from "framer-motion"

export function QuickActions() {
  const router = useRouter()

  const actions = [
    { title: "Add Member", icon: UserPlus, href: "/members", color: "bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white" },
    { title: "Collect Payment", icon: CreditCard, href: "/payments", color: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white" },
    { title: "Mark Attendance", icon: CalendarCheck, href: "/attendance", color: "bg-orange-500/10 text-orange-500 hover:bg-orange-500 hover:text-white" },
    { title: "Send WhatsApp", icon: MessageCircle, href: "/whatsapp", color: "bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white" },
  ]

  return (
    <div>
      <SectionTitle title="Quick Actions" subtitle="Frequently used actions" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <Button
              variant="outline"
              onClick={() => router.push(action.href)}
              className={`flex h-28 w-full flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed transition-all duration-300 ${action.color}`}
            >
              <action.icon className="size-6" />
              <span className="text-sm font-medium">{action.title}</span>
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
