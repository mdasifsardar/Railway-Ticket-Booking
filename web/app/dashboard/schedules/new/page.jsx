import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { requireRole } from "@/lib/dashboard-access"
import { ScheduleForm } from "../schedule-form"

export const metadata = {
  title: "New train",
}

export default async function NewTrainPage() {
  await requireRole("admin", "operator")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/dashboard/schedules"
          className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to trains
        </Link>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          New train
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a train with its route, times and fare. It is saved to your
          account and appears in your train list.
        </p>
      </div>

      <ScheduleForm />
    </div>
  )
}
