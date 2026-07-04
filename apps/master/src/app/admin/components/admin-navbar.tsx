"use client"

import { SidebarTrigger } from "@shared/components/ui/sidebar"
import { ModeToggle } from "@shared/components/mode-toggle"
import { Button } from "@shared/components/ui/button"
import { LogOut, ExternalLink } from "lucide-react"
import Link from "next/link"
import { adminLogout } from "@/app/actions/admin"

export function AdminNavbar() {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background px-4 md:px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <h1 className="text-lg font-semibold md:hidden">GymOS Admin</h1>
      </div>
      <div className="flex items-center gap-4">
        <ModeToggle />
        <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/" />}>
          <ExternalLink className="mr-2 h-4 w-4" />
          View Customer App
        </Button>
        <form action={adminLogout}>
          <Button variant="ghost" size="sm" type="submit">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </form>
      </div>
    </header>
  )
}
