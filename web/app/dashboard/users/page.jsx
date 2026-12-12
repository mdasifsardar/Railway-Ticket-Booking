import { requireRole } from "@/lib/dashboard-access"
import { fetchUsers } from "@/lib/users-api"
import { UsersTable } from "./users-table"

export const metadata = {
  title: "Users",
}

export default async function DashboardUsersPage() {
  const { session } = await requireRole("admin")

  let users = []
  let error = null

  try {
    users = (await fetchUsers()).data
  } catch (loadError) {
    error =
      loadError instanceof Error ? loadError.message : "Could not load users."
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Change a user&apos;s role between passenger, operator and admin.
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      ) : (
        <UsersTable users={users} currentUserId={session.user.id} />
      )}
    </div>
  )
}
