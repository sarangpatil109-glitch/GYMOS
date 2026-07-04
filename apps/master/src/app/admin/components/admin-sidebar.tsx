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
import { LayoutDashboard, Users, PlusCircle, Settings, Mail, Download, Key, CodeSquare } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navGroups = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", url: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Customers",
    items: [
      { title: "Customers", url: "/admin/customers", icon: Users },
      { title: "Create Gym", url: "/admin/create-gym", icon: PlusCircle },
      { title: "Licenses", url: "/admin/licenses", icon: Key },
    ],
  },
  {
    label: "Delivery",
    items: [
      { title: "Downloads", url: "/admin/downloads", icon: Download },
      { title: "Email Center", url: "/admin/email", icon: Mail },
    ],
  },
  {
    label: "System",
    items: [{ title: "Settings", url: "/admin/settings", icon: Settings }],
  },
]

export function AdminSidebar() {
  const { state } = useSidebar()
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-sidebar">
      <SidebarHeader className="p-4 flex flex-row items-center gap-3">
        <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white shadow-md">
          <CodeSquare className="size-5" />
        </div>
        {state !== "collapsed" && (
          <div className="flex flex-col gap-0.5 leading-none animate-in-fade">
            <span className="font-bold text-lg">GymOS Admin</span>
            <span className="text-xs text-muted-foreground font-medium">SaaS Engine</span>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="px-2 mt-2 gap-4">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-0">
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => {
                const isActive =
                  item.url === "/admin" ? pathname === "/admin" : pathname.startsWith(item.url)
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      render={<Link href={item.url} />}
                      tooltip={item.title}
                      isActive={isActive}
                      className="relative transition-all duration-200 hover:bg-orange-600/10 hover:text-orange-500 data-active:bg-orange-600/10 data-active:text-orange-500 data-active:before:absolute data-active:before:left-0 data-active:before:top-1/2 data-active:before:h-4/5 data-active:before:w-0.5 data-active:before:-translate-y-1/2 data-active:before:rounded-full data-active:before:bg-orange-600"
                    >
                      <item.icon className="size-5" />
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
          <div className="text-xs text-muted-foreground text-center">
            GymOS Admin &copy; {new Date().getFullYear()}
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}
