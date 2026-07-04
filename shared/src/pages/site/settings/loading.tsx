import { PageHeaderSkeleton } from "@shared/components/ui/table-skeleton"
import { Skeleton } from "@shared/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col gap-6 max-w-4xl pb-10">
      <PageHeaderSkeleton />
      <Skeleton className="h-72 w-full rounded-lg" />
      <Skeleton className="h-56 w-full rounded-lg" />
    </div>
  )
}
