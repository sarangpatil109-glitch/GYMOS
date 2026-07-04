import { PageHeaderSkeleton } from "@shared/components/ui/table-skeleton"
import { Skeleton } from "@shared/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col gap-8 pb-20">
      <PageHeaderSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-96 w-full rounded-lg" />
    </div>
  )
}
