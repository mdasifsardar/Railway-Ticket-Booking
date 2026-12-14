import { redirect } from "next/navigation"
import { getRole } from "./roles"
import { getSession } from "./session"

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
