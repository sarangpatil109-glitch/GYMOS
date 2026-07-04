"use client"

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@shared/components/ui/card"
import { CreditCard } from "lucide-react"

const COLORS = ["#f97316", "#0ea5e9", "#10b981", "#8b5cf6", "#64748b"]
const METHOD_LABELS: Record<string, string> = {
  CASH: "Cash",
  UPI: "UPI",
  CARD: "Card",
  BANK: "Bank Transfer",
  OTHER: "Other",
}

interface PaymentMethodChartProps {
  breakdown: Record<string, number>
}

export function PaymentMethodChart({ breakdown }: PaymentMethodChartProps) {
  const data = Object.entries(breakdown).map(([key, value]) => ({
    name: METHOD_LABELS[key] ?? key,
    value,
  }))

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="size-5 text-amber-500" />
            Payment Methods
          </CardTitle>
          <CardDescription>Collection by payment method</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[220px] text-muted-foreground">
          No payment data yet.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="size-5 text-amber-500" />
          Payment Methods
        </CardTitle>
        <CardDescription>Collection by payment method</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "12px", boxShadow: "0 8px 24px -8px rgba(15,23,42,0.18)" }}
              formatter={((val: any) => [`₹${Number(val).toLocaleString()}`, ""]) as any}
            />
            <Legend iconType="circle" iconSize={8} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
