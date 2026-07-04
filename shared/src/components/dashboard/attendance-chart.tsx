"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@shared/components/ui/card"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts"
import { motion } from "framer-motion"

const data = [
  { name: "Mon", attendance: 145 },
  { name: "Tue", attendance: 182 },
  { name: "Wed", attendance: 165 },
  { name: "Thu", attendance: 190 },
  { name: "Fri", attendance: 210 },
  { name: "Sat", attendance: 250 },
  { name: "Sun", attendance: 120 },
]

export function AttendanceChart() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="h-full"
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Weekly Attendance</CardTitle>
          <CardDescription>Check-ins per day for the last 7 days</CardDescription>
        </CardHeader>
        <CardContent className="px-2 pb-4">
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 10, right: 30, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="name"
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.5 }}
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "12px",
                    boxShadow: "0 8px 24px -8px rgba(15,23,42,0.18)",
                  }}
                />
                <Bar dataKey="attendance" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.name === "Sat" || entry.name === "Sun"
                        ? "var(--chart-2)"
                        : "var(--primary)"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
