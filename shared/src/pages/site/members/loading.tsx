import { PageHeaderSkeleton, TableSkeleton } from "@shared/components/ui/table-skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col gap-6 pb-10">
      <PageHeaderSkeleton />
      <TableSkeleton rows={8} cols={6} />
    </div>
  )
}
