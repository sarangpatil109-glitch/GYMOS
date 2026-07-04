"use client"

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"
import { TableHead } from "@shared/components/ui/table"
import { cn } from "@shared/lib/utils"

export type SortDirection = "asc" | "desc" | null

interface SortableHeadProps<T extends string> {
  label: string
  column: T
  activeColumn: T | null
  direction: SortDirection
  onSort: (column: T) => void
  className?: string
}

export function SortableHead<T extends string>({
  label,
  column,
  activeColumn,
  direction,
  onSort,
  className,
}: SortableHeadProps<T>) {
  const isActive = activeColumn === column
  const Icon = !isActive ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown

  return (
    <TableHead className={className}>
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-sm font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          isActive ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {label}
        <Icon className={cn("size-3.5", isActive ? "opacity-100" : "opacity-40")} />
      </button>
    </TableHead>
  )
}
