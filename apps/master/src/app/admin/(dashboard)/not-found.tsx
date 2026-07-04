import { SearchX, Home } from "lucide-react"
import { Button } from "@shared/components/ui/button"
import Link from "next/link"

export default function AdminNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center px-6 animate-in-up">
      <div className="flex size-16 items-center justify-center rounded-full bg-muted">
        <SearchX className="size-8 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This admin page doesn&apos;t exist or may have been moved.
        </p>
      </div>
      <Button className="mt-2" nativeButton={false} render={<Link href="/admin" />}>
        <Home className="mr-2 size-4" /> Back to Admin Dashboard
      </Button>
    </div>
  )
}
