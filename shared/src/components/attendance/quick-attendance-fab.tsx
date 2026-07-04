"use client"

import { Button } from "@shared/components/ui/button"
import { ScanFace } from "lucide-react"
import { motion } from "framer-motion"

interface QuickAttendanceFabProps {
  onOpenSearch: () => void
}

export function QuickAttendanceFab({ onOpenSearch }: QuickAttendanceFabProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 20 }}
      className="fixed bottom-8 right-8 z-50"
    >
      <Button
        className="size-16 rounded-full shadow-xl bg-emerald-500 hover:bg-emerald-600 transition-all hover:scale-105"
        onClick={onOpenSearch}
      >
        <ScanFace className="size-8" />
        <span className="sr-only">Quick Attendance</span>
      </Button>
    </motion.div>
  )
}
