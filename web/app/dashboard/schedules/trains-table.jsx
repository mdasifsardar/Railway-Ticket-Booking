import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
})

const fareFormatter = new Intl.NumberFormat("en-US")

function formatDateTime(value) {
  return value ? dateTimeFormatter.format(new Date(value)) : "\u2014"
}

export function TrainsTable({ trains }) {
  if (trains.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed bg-background p-8 text-center">
        <div>
          <p className="font-medium">No trains yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first train to start selling seats on this route.
          </p>
        </div>

        <Link
          href="/dashboard/schedules/new"
          className={cn(buttonVariants({ variant: "outline" }), "h-9 px-4")}
        >
          Create your first train
        </Link>
      </div>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border bg-background">
      <Table className="min-w-[48rem]">
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="px-4">Train</TableHead>
            <TableHead className="px-4">Route</TableHead>
            <TableHead className="px-4">Departure</TableHead>
            <TableHead className="px-4">Arrival</TableHead>
            <TableHead className="px-4 text-right">Fare</TableHead>
            <TableHead className="px-4 text-right">Seats</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {trains.map((train) => (
            <TableRow key={train.id}>
              <TableCell className="px-4 py-3 whitespace-normal">
                <p className="font-medium">{train.name}</p>
                <p className="text-xs text-muted-foreground">{train.number}</p>
              </TableCell>

              <TableCell className="px-4 py-3 whitespace-normal">
                {train.origin} → {train.destination}
              </TableCell>

              <TableCell className="px-4 py-3">
                {formatDateTime(train.departureTime)}
              </TableCell>

              <TableCell className="px-4 py-3">
                {formatDateTime(train.arrivalTime)}
              </TableCell>

              <TableCell className="px-4 py-3 text-right tabular-nums">
                BDT {fareFormatter.format(train.fare)}
              </TableCell>

              <TableCell className="px-4 py-3 text-right tabular-nums">
                {train.confirmedCount} / {train.capacity}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  )
}
