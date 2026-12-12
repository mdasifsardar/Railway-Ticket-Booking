import Link from "next/link"
import { redirect } from "next/navigation"
import { TrainFront } from "lucide-react"

import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { DashboardSignOut } from "@/components/dashboard/dashboard-sign-out"
import { getRole } from "@/lib/roles"
import { getSession } from "@/lib/session"

export const metadata = {
  title: {
    default: "Dashboard",
    template: "%s · RailBondhu Dashboard",
  },
}

export default async function DashboardLayout({ children }) {
  const session = await getSession()

  if (!session) {
    redirect("/sign-in")
  }

  const role = getRole(session.user.role)
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1)

  return (
    <div className="min-h-svh bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-sidebar lg:flex">
        <div className="flex h-16 items-center border-b px-5">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[0.65rem] bg-primary text-primary-foreground">
              <TrainFront className="size-4.5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight">
                RailBondhu
              </span>
              <span className="text-[0.65rem] font-medium tracking-wider text-muted-foreground uppercase">
                Dashboard
              </span>
            </span>
          </Link>
        </div>

        <DashboardNav role={role} className="flex-1 overflow-y-auto p-3" />

        <div className="border-t p-4">
          <p className="truncate text-sm font-medium">{session.user.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {session.user.email}
          </p>
          <p className="mt-1 text-[0.65rem] font-medium tracking-wider text-muted-foreground uppercase">
            {roleLabel}
          </p>
          <div className="mt-3">
            <DashboardSignOut />
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        {/* Small screens: no header, just the role menu and sign out */}
        <div className="flex items-center gap-2 border-b bg-background px-3 py-2 lg:hidden">
          <DashboardNav role={role} variant="tabs" className="flex-1" />
          <DashboardSignOut compact />
        </div>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  )
}
