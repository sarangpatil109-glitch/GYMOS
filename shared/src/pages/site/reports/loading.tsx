import { PageHeaderSkeleton } from "@shared/components/ui/table-skeleton"
import { ChartCardSkeleton } from "@shared/components/dashboard/skeleton-loaders"
import { Skeleton } from "@shared/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col gap-8 pb-10">
      <PageHeaderSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
    </div>
  )
}
