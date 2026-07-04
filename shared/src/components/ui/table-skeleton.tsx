import { Skeleton } from "@shared/components/ui/skeleton"

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-16 w-full rounded-2xl" />
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-12px_rgba(15,23,42,0.10)]">
        <div className="border-b border-border/70 bg-muted/40 p-3">
          <div className="flex gap-6">
            {Array.from({ length: cols }).map((_, i) => (
              <Skeleton key={i} className="h-4 flex-1" />
            ))}
          </div>
        </div>
        <div className="divide-y">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="flex items-center gap-6 p-3">
              {Array.from({ length: cols }).map((_, c) => (
                <Skeleton key={c} className={c === 0 ? "h-8 flex-1" : "h-4 flex-1"} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PageHeaderSkeleton() {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-9 w-32 rounded-md" />
    </div>
  )
}
