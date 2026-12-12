import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight } from "lucide-react"

import { dashboardLinksByRole } from "@/lib/dashboard-links"
import { getRole } from "@/lib/roles"
import { getSession } from "@/lib/session"

const roleIntro = {
  admin: "Manage users, schedules, bookings and stations.",
  operator: "Manage your train schedules and check occupancy.",
  passenger: "Find trains and keep track of your bookings.",
}

export default async function DashboardOverviewPage() {
  const session = await getSession()

  if (!session) {
    redirect("/sign-in")
  }

  const role = getRole(session.user.role)
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1)
  const links = dashboardLinksByRole[role].filter(
    (link) => link.href !== "/dashboard"
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {roleLabel} dashboard
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          Welcome back, {session.user.name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{roleIntro[role]}</p>
      </div>

      {links.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-background p-8 text-center text-sm text-muted-foreground">
          Your dashboard pages will appear here.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {links.map((link) => {
            const Icon = link.icon

            return (
              <Link
                key={link.href}
                href={link.href}
                className="group rounded-xl border bg-background p-5 transition-colors outline-none hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Icon
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <h2 className="font-medium">{link.label}</h2>
                  </div>
                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {link.description}
                </p>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
