import { SearchX, Home } from "lucide-react"
import { Button } from "@shared/components/ui/button"
import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center px-6 animate-in-up">
      <div className="flex size-16 items-center justify-center rounded-full bg-muted">
        <SearchX className="size-8 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
      </div>
      <Button className="mt-2" nativeButton={false} render={<Link href="/" />}>
        <Home className="mr-2 size-4" /> Back to Dashboard
      </Button>
    </div>
  )
}
