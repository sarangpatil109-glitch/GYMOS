import { getMembers } from "@shared/actions/members"
import { MembersTable } from "@shared/components/members/members-table"

// Ensure this page is rendered dynamically to fetch the latest members
export const dynamic = 'force-dynamic'

// Need a client wrapper for the Add Member Dialog state
import { MembersClientPage } from "./members-client-page"

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const [result, params] = await Promise.all([getMembers(), searchParams])
  const members = result.success ? result.data : []

  return (
    <div className="flex flex-col gap-6 h-full pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Members</h1>
          <p className="text-muted-foreground">Manage your gym members and their subscriptions.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* We will render the Add Member button and dialog inside a client component */}
          <MembersClientPage members={members as any} />
        </div>
      </div>

      <MembersTable data={members as any} initialQuery={params?.q ?? ""} />
    </div>
  )
}
