import { PageHeaderSkeleton, TableSkeleton } from "@shared/components/ui/table-skeleton"

export default function Loading() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <TableSkeleton rows={6} cols={7} />
    </div>
  )
}
