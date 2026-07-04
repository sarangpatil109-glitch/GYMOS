import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { LucideIcon } from "lucide-react"
import { cn } from "@shared/lib/utils"

interface ReportCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  iconColor?: string
  iconBg?: string
  trend?: number   // percentage vs last period, positive = up, negative = down
  className?: string
}

export function ReportCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = "text-primary",
  iconBg = "bg-primary/10",
  trend,
  className,
}: ReportCardProps) {
  return (
    <Card className={cn("card-hover group", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={cn("rounded-xl p-2.5 transition-colors", iconBg, "transition-transform duration-200 group-hover:scale-110")}>
          <Icon className={cn("size-4", iconColor)} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-[1.75rem] leading-none font-bold tracking-tight">{value}</div>
        <div className="flex items-center gap-2 mt-1">
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
          {trend !== undefined && (
            <span className={cn(
              "text-xs font-medium",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? "▲" : "▼"} {Math.abs(trend)}%
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
