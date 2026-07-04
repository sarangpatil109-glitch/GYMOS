import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { AdminSidebar } from "../components/admin-sidebar"
import { AdminNavbar } from "../components/admin-navbar"
import { SidebarProvider } from "@shared/components/ui/sidebar"
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth"

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const isAuthed = await verifyAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)

  if (!isAuthed) {
    redirect("/admin/login")
  }

  return (
    <SidebarProvider>
      <AdminSidebar />
      <div className="flex flex-col flex-1 w-full min-h-screen">
        <AdminNavbar />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-background text-foreground">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}
