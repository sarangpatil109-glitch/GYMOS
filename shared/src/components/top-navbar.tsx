"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { SidebarTrigger } from "@shared/components/ui/sidebar"
import { Bell, BellOff, Search, Sun, Moon, Settings, LogOut, UserCog, AlertCircle, CreditCard, Cake } from "lucide-react"
import { Input } from "@shared/components/ui/input"
import { Button } from "@shared/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@shared/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu"
import { useTheme } from "next-themes"
import { useDemo } from "@shared/providers/demo-provider"
import { Badge } from "@shared/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import type { DashboardNotification } from "@shared/actions/dashboard"

const NOTIFICATION_STYLES: Record<DashboardNotification["type"], { icon: typeof AlertCircle; color: string; bg: string }> = {
  expiry: { icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-500/10" },
  payment: { icon: CreditCard, color: "text-amber-500", bg: "bg-amber-500/10" },
  birthday: { icon: Cake, color: "text-blue-500", bg: "bg-blue-500/10" },
}

interface TopNavbarProps {
  ownerName: string
  gymName: string
  logo: string
  notifications: DashboardNotification[]
}

export function TopNavbar({ ownerName, gymName, logo, notifications }: TopNavbarProps) {
  const router = useRouter()
  const { setTheme, theme } = useTheme()
  const { isDemoMode, showActivationPopup } = useDemo()
  const [query, setQuery] = useState("")

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const term = query.trim()
    if (term) router.push(`/members?q=${encodeURIComponent(term)}`)
  }

  return (
    <header className="glass-nav sticky top-0 z-10 flex h-16 shrink-0 items-center gap-4 border-b border-border/70 px-4 transition-colors md:px-6">
      <SidebarTrigger className="-ml-1" />

      <div className="flex flex-1 items-center gap-4 px-1 md:px-2">
        <form onSubmit={handleSearch} className="relative w-full max-w-sm">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search members by name or phone..."
            aria-label="Search members"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full border-transparent bg-muted/60 pr-14 pl-9 shadow-none transition-all focus-visible:border-ring focus-visible:bg-card focus-visible:ring-3"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
            Enter
          </kbd>
        </form>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {isDemoMode && (
          <Badge
            variant="destructive"
            className="uppercase tracking-widest text-xs px-2 py-0.5 animate-pulse bg-red-500/90 hover:bg-red-500 cursor-pointer"
            onClick={() => showActivationPopup()}
          >
            Demo Mode
          </Badge>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          className="rounded-xl text-muted-foreground hover:text-foreground"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" aria-label="Notifications" className="relative rounded-xl text-muted-foreground hover:text-foreground" />
            }
          >
            <Bell className="h-5 w-5" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-primary">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="px-2 py-1.5 text-sm font-semibold">Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
                <BellOff className="size-6 opacity-30" />
                <span className="text-xs">You&apos;re all caught up</span>
              </div>
            ) : (
              <div className="flex flex-col gap-0.5 py-1">
                {notifications.map((note) => {
                  const { icon: Icon, color, bg } = NOTIFICATION_STYLES[note.type]
                  return (
                    <div key={note.id} className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted/60">
                      <div className={`shrink-0 rounded-full p-1.5 ${bg} ${color}`}>
                        <Icon className="size-3.5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-medium leading-snug">{note.title}</span>
                        <span className="mt-0.5 text-[11px] text-muted-foreground">
                          {formatDistanceToNow(new Date(note.time), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={<button type="button" aria-label="Account menu" className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50" />}
          >
            <Avatar className="h-8.5 w-8.5 cursor-pointer border-2 border-card shadow-sm ring-1 ring-border transition-transform hover:scale-105">
              <AvatarImage src={logo} alt={ownerName} />
              <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                {ownerName.charAt(0)}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex flex-col gap-0.5">
              <span className="font-medium text-foreground">{ownerName}</span>
              <span className="text-xs font-normal text-muted-foreground">{gymName}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/settings" className="cursor-pointer" />}>
              <Settings className="mr-2 h-4 w-4" /> Settings
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/settings" className="cursor-pointer" />}>
              <UserCog className="mr-2 h-4 w-4" /> Staff & Access
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              className="cursor-pointer"
              onClick={() => isDemoMode && showActivationPopup()}
            >
              <LogOut className="mr-2 h-4 w-4" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
