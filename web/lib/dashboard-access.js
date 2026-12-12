import { redirect } from "next/navigation"

import { getRole } from "./roles"
import { getSession } from "./session"

// Put this at the top of a dashboard page.
// Example: await requireRole("admin")
// If the signed-in user does not have one of the roles,
// they are sent back to their own dashboard.
export async function requireRole(...allowedRoles) {
  const session = await getSession()

  if (!session) {
    redirect("/sign-in")
  }

  const role = getRole(session.user.role)

  if (!allowedRoles.includes(role)) {
    redirect("/dashboard")
  }

  return { session, role }
}
