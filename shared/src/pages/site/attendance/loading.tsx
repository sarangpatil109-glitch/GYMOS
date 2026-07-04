import { PageHeaderSkeleton, TableSkeleton } from "@shared/components/ui/table-skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col gap-6 pb-10">
      <PageHeaderSkeleton />
      <TableSkeleton rows={6} cols={5} />
    </div>
  )
}
