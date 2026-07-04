"use client"

import * as React from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@shared/components/ui/sidebar"
import { LayoutDashboard, Users, CalendarCheck, CreditCard, BarChart, MessageCircle, Settings, Dumbbell } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navGroups = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", url: "/", icon: LayoutDashboard }],
  },
  {
    label: "Operations",
    items: [
      { title: "Members", url: "/members", icon: Users },
      { title: "Attendance", url: "/attendance", icon: CalendarCheck },
      { title: "Payments", url: "/payments", icon: CreditCard },
    ],
  },
  {
    label: "Insights",
    items: [
      { title: "Reports", url: "/reports", icon: BarChart },
      { title: "WhatsApp", url: "/whatsapp", icon: MessageCircle },
    ],
  },
  {
    label: "System",
    items: [{ title: "Settings", url: "/settings", icon: Settings }],
  },
]

export function AppSidebar({ gymName }: { gymName: string }) {
  const { state } = useSidebar()
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar">
      <SidebarHeader className="flex flex-row items-center gap-3 p-4">
        <div className="flex aspect-square size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30">
          <Dumbbell className="size-5" />
        </div>
        {state !== "collapsed" && (
          <div className="flex flex-col gap-0.5 leading-none animate-in-fade">
            <span className="truncate text-[15px] font-semibold tracking-tight">{gymName}</span>
            <span className="text-[11px] font-medium text-muted-foreground">Management Suite</span>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="mt-2 gap-5 px-2.5">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-0">
            <SidebarGroupLabel className="text-[10.5px] font-semibold tracking-wider text-sidebar-foreground/45 uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {group.items.map((item) => {
                const isActive = item.url === "/" ? pathname === "/" : pathname.startsWith(item.url)
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      render={<Link href={item.url} />}
                      tooltip={item.title}
                      isActive={isActive}
                      className="relative hover:bg-primary/8 data-active:bg-primary/10 data-active:before:absolute data-active:before:top-1/2 data-active:before:left-0 data-active:before:h-[60%] data-active:before:w-[3px] data-active:before:-translate-y-1/2 data-active:before:rounded-full data-active:before:bg-primary"
                    >
                      <item.icon className="size-[18px]" strokeWidth={2} />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4">
        {state !== "collapsed" && (
          <div className="text-center text-[11px] text-muted-foreground/70">
            &copy; {new Date().getFullYear()} GymOS
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}
