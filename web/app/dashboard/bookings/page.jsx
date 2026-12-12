import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireRole } from "@/lib/dashboard-access"

export const metadata = {
  title: "Bookings",
}

export default async function DashboardBookingsPage() {
  await requireRole("admin", "passenger")

  return (
    <DashboardPlaceholder
      title="Bookings"
      description="Bookings and tickets will live here."
    />
  )
}
