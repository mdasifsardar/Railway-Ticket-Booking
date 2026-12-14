"use client"

import { useState } from "react"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { saveTrain } from "./actions"

// Bangladesh is UTC+6 all year, so the offset is fixed (no DST).
function toDhakaIso(value) {
  if (!value) {
    return ""
  }

  return value.length === 16 ? `${value}:00+06:00` : `${value}+06:00`
}

export function ScheduleForm() {
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    const train = {
      name: String(formData.get("name")).trim(),
      number: String(formData.get("number")).trim(),
      origin: String(formData.get("origin")).trim(),
      destination: String(formData.get("destination")).trim(),
      departureTime: toDhakaIso(String(formData.get("departureTime"))),
      arrivalTime: toDhakaIso(String(formData.get("arrivalTime"))),
      timeZone: String(formData.get("timeZone")).trim(),
      fare: Number(formData.get("fare")),
      capacity: Number(formData.get("capacity")),
      confirmedCount: 0,
    }

    setSaved(null)

    if (train.origin.toLowerCase() === train.destination.toLowerCase()) {
      setError("Origin and destination must be different.")
      return
    }

    if (new Date(train.departureTime) <= new Date()) {
      setError("Departure time must be in the future.")
      return
    }

    if (new Date(train.arrivalTime) <= new Date(train.departureTime)) {
      setError("Arrival time must be after departure time.")
      return
    }

    setError(null)
    setSaving(true)

    const result = await saveTrain(train)

    setSaving(false)

    if (!result.ok) {
      setError(result.message)
      return
    }

    setSaved(result.train)
    form.reset()
  }

  return (
    <div className="mx-auto max-w-6xl rounded-xl border bg-background p-6">
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="name">Train name</FieldLabel>
              <Input
                id="name"
                name="name"
                required
                maxLength={120}
                placeholder="Subarna Express"
                className="h-11 px-3 text-[0.9375rem]"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="number">Train number</FieldLabel>
              <Input
                id="number"
                name="number"
                required
                maxLength={20}
                placeholder="SB-701"
                className="h-11 px-3 text-[0.9375rem]"
              />
              <FieldDescription className="text-xs">
                Display code, e.g. SB-701.
              </FieldDescription>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="origin">Origin</FieldLabel>
              <Input
                id="origin"
                name="origin"
                required
                maxLength={120}
                placeholder="Dhaka"
                className="h-11 px-3 text-[0.9375rem]"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="destination">Destination</FieldLabel>
              <Input
                id="destination"
                name="destination"
                required
                maxLength={120}
                placeholder="Chattogram"
                className="h-11 px-3 text-[0.9375rem]"
              />
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="departureTime">Departure time</FieldLabel>
              <Input
                id="departureTime"
                name="departureTime"
                type="datetime-local"
                required
                className="h-11 px-3 text-[0.9375rem]"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="arrivalTime">Arrival time</FieldLabel>
              <Input
                id="arrivalTime"
                name="arrivalTime"
                type="datetime-local"
                required
                className="h-11 px-3 text-[0.9375rem]"
              />
            </Field>
            <FieldDescription className="text-xs sm:col-span-2">
              Times are saved as Asia/Dhaka (+06:00).
            </FieldDescription>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="timeZone">Time zone</FieldLabel>
              <Input
                id="timeZone"
                name="timeZone"
                required
                defaultValue="Asia/Dhaka"
                className="h-11 px-3 text-[0.9375rem]"
              />
              <FieldDescription className="text-xs">
                Asia/Dhaka for this project.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="fare">Fare (BDT)</FieldLabel>
              <Input
                id="fare"
                name="fare"
                type="number"
                inputMode="numeric"
                required
                min={1}
                step={1}
                placeholder="500"
                className="h-11 px-3 text-[0.9375rem]"
              />
              <FieldDescription className="text-xs">
                Whole taka per seat.
              </FieldDescription>
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="capacity">Capacity</FieldLabel>
            <Input
              id="capacity"
              name="capacity"
              type="number"
              inputMode="numeric"
              required
              min={1}
              step={1}
              defaultValue={100}
              className="h-11 px-3 text-[0.9375rem] sm:max-w-48"
            />
            <FieldDescription className="text-xs">
              Total seats on the train. Confirmed bookings start at 0.
            </FieldDescription>
          </Field>

          {error && <FieldError>{error}</FieldError>}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="submit"
              size="lg"
              disabled={saving}
              className="h-11 cursor-pointer px-5 text-sm"
            >
              {saving ? "Saving…" : "Save train"}
            </Button>

            <Link
              href="/dashboard/schedules"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 justify-center px-5 text-sm"
              )}
            >
              Cancel
            </Link>
          </div>
        </FieldGroup>
      </form>

      {saved && (
        <div className="mt-6 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
          <p className="font-medium">Train saved</p>
          <p className="mt-1 text-muted-foreground">
            {saved.name} ({saved.number}) — {saved.origin} → {saved.destination}
          </p>
          <Link
            href="/dashboard/schedules"
            className="mt-2 inline-block font-medium text-primary underline-offset-4 hover:underline"
          >
            View all trains
          </Link>
        </div>
      )}
    </div>
  )
}
