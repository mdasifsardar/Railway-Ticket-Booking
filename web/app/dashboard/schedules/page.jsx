import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireRole } from "@/lib/dashboard-access"

export const metadata = {
  title: "Schedules",
}

export default async function DashboardSchedulesPage() {
  await requireRole("admin", "operator")

  return (
    <DashboardPlaceholder
      title="Schedules"
      description="Train schedules and seat occupancy will live here."
    />
  )
}
