"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Bell, BellOff, AlertCircle, CreditCard, Cake } from "lucide-react"
import { motion } from "framer-motion"
import { formatDistanceToNow } from "date-fns"
import type { DashboardNotification } from "@shared/actions/dashboard"

const STYLES: Record<DashboardNotification["type"], { icon: typeof AlertCircle; color: string; bg: string }> = {
  expiry: { icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-500/10" },
  payment: { icon: CreditCard, color: "text-amber-500", bg: "bg-amber-500/10" },
  birthday: { icon: Cake, color: "text-blue-500", bg: "bg-blue-500/10" },
}

interface NotificationsWidgetProps {
  notifications: DashboardNotification[]
}

export function NotificationsWidget({ notifications }: NotificationsWidgetProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="size-4.5 text-primary" />
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center text-muted-foreground">
            <BellOff className="size-8 opacity-30" />
            <span className="text-sm">You&apos;re all caught up</span>
          </div>
        ) : (
          notifications.map((note, index) => {
            const { icon: Icon, color, bg } = STYLES[note.type]
            return (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex cursor-pointer items-start gap-4 rounded-xl p-3 transition-colors hover:bg-muted/50"
              >
                <div className={`p-2 rounded-full shrink-0 ${bg} ${color}`}>
                  <Icon className="size-4" />
                </div>
                <div className="flex flex-col flex-1">
                  <span className="text-sm font-medium leading-tight">{note.title}</span>
                  <span className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(note.time), { addSuffix: true })}
                  </span>
                </div>
              </motion.div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
