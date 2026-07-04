"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { LucideIcon } from "lucide-react"
import { motion } from "framer-motion"

interface StatCardProps {
  title: string
  value: string
  subtitle: string
  icon: LucideIcon
  percentage?: number
  index?: number
}

export function StatCard({ title, value, subtitle, icon: Icon, percentage, index = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Card className="card-hover group cursor-default hover:border-primary/30">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground">
            {title}
          </CardTitle>
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <Icon className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-[1.75rem] leading-none font-bold tracking-tight">{value}</div>
          <div className="mt-2 flex items-center gap-2">
            {percentage !== undefined && (
              <span
                className={`text-xs font-semibold ${
                  percentage >= 0 ? "text-success" : "text-destructive"
                }`}
              >
                {percentage > 0 ? "+" : ""}
                {percentage}%
              </span>
            )}
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
