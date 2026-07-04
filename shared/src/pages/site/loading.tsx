import { StatCardSkeleton, ChartCardSkeleton, ListCardSkeleton } from "@shared/components/dashboard/skeleton-loaders"
import { PageHeaderSkeleton } from "@shared/components/ui/table-skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col gap-8 pb-10">
      <PageHeaderSkeleton />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 h-[400px]">
          <ChartCardSkeleton />
        </div>
        <div className="col-span-3 h-[400px]">
          <ChartCardSkeleton />
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <ListCardSkeleton />
        <ListCardSkeleton />
        <ListCardSkeleton />
      </div>
    </div>
  )
}
