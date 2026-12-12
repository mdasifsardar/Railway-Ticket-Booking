import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireRole } from "@/lib/dashboard-access"

export const metadata = {
  title: "Stations",
}

export default async function DashboardStationsPage() {
  await requireRole("admin")

  return (
    <DashboardPlaceholder
      title="Stations"
      description="Station management will live here."
    />
  )
}
