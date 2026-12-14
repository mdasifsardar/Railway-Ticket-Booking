import Link from "next/link"
import { Plus } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { requireRole } from "@/lib/dashboard-access"
import { fetchTrains } from "@/lib/trains-api"
import { TrainsTable } from "./trains-table"

export const metadata = {
  title: "Trains",
}

export default async function DashboardSchedulesPage() {
  await requireRole("admin", "operator")

  let trains = []
  let error = null

  try {
    trains = (await fetchTrains()).data
  } catch (loadError) {
    error =
      loadError instanceof Error ? loadError.message : "Could not load trains."
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Trains</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Trains you have added, with route, times, fare and seats.
          </p>
        </div>

        <Link
          href="/dashboard/schedules/new"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 cursor-pointer px-4"
          )}
        >
          <Plus aria-hidden="true" />
          New train
        </Link>
      </div>

      {error ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      ) : (
        <TrainsTable trains={trains} />
      )}
    </div>
  )
}
