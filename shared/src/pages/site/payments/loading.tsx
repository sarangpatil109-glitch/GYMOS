import { PageHeaderSkeleton, TableSkeleton } from "@shared/components/ui/table-skeleton"
import { Skeleton } from "@shared/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col gap-6 pb-10">
      <PageHeaderSkeleton />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-24 rounded-lg" />
        <Skeleton className="h-24 rounded-lg" />
        <Skeleton className="h-24 rounded-lg" />
      </div>
      <TableSkeleton rows={8} cols={7} />
    </div>
  )
}
