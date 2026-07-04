"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Activity, User, CreditCard, CheckCircle, RefreshCcw, Inbox } from "lucide-react"
import { motion } from "framer-motion"
import { formatDistanceToNow } from "date-fns"
import type { DashboardActivityItem } from "@shared/actions/dashboard"

const ICONS: Record<DashboardActivityItem["type"], { icon: typeof User; color: string }> = {
  member: { icon: User, color: "text-emerald-500" },
  payment: { icon: CreditCard, color: "text-blue-500" },
  attendance: { icon: CheckCircle, color: "text-orange-500" },
  renewal: { icon: RefreshCcw, color: "text-indigo-500" },
}

interface RecentActivityProps {
  activities: DashboardActivityItem[]
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="size-4.5 text-primary" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center text-muted-foreground">
            <Inbox className="size-8 opacity-30" />
            <span className="text-sm">No activity yet</span>
          </div>
        ) : (
          <div className="relative pl-6 border-l border-muted/60 ml-2 space-y-6 mt-2">
            {activities.map((activity, index) => {
              const { icon: Icon, color } = ICONS[activity.type]
              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="relative"
                >
                  <div className="absolute -left-[35px] top-1 p-1 bg-background border rounded-full">
                    <Icon className={`size-3.5 ${color}`} />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex justify-between items-start gap-4">
                      <span className="text-sm font-medium">{activity.title}</span>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(activity.time), { addSuffix: true })}
                      </span>
                    </div>
                    <span className="text-sm text-muted-foreground mt-0.5">{activity.subtitle}</span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
