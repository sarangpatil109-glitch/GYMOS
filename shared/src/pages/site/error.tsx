"use client"

import { useEffect } from "react"
import { AlertTriangle, RotateCcw, Home } from "lucide-react"
import { Button } from "@shared/components/ui/button"
import Link from "next/link"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center px-6 animate-in-up">
      <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10">
        <AlertTriangle className="size-8 text-destructive" strokeWidth={1.5} />
      </div>
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          An unexpected error occurred while loading this page. You can try again, or head back to your dashboard.
        </p>
      </div>
      <div className="flex items-center gap-3 mt-2">
        <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
          <Home className="mr-2 size-4" /> Go to Dashboard
        </Button>
        <Button onClick={() => reset()}>
          <RotateCcw className="mr-2 size-4" /> Try Again
        </Button>
      </div>
    </div>
  )
}
