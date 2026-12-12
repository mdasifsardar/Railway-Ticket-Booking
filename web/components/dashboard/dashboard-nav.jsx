"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { dashboardLinksByRole } from "@/lib/dashboard-links"
import { cn } from "@/lib/utils"

export function DashboardNav({ role, variant = "sidebar", className }) {
  const pathname = usePathname()
  const links = dashboardLinksByRole[role]

  return (
    <nav
      aria-label="Dashboard"
      className={cn(
        variant === "sidebar"
          ? "flex flex-col gap-1"
          : "flex items-center gap-1 overflow-x-auto",
        className
      )}
    >
      {links.map((link) => {
        const isActive =
          link.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(link.href)
        const Icon = link.icon

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
              variant === "sidebar" ? "px-3 py-2" : "px-3 py-1.5",
              isActive
                ? "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
