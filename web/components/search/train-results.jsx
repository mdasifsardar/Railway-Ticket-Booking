"use client"

import { useRouter } from "next/navigation"
import {
  formatTrainDateTime,
  formatTrainDuration,
  formatTrainFare,
} from "@/lib/train-format"

export default function TrainResults({ trains }) {
  const router = useRouter()

  function selectTrain(trainId) {
    const returnTo = `${window.location.pathname}${window.location.search}`
    const query = new URLSearchParams({ returnTo })

    router.push(`/trains/${encodeURIComponent(trainId)}?${query.toString()}`)
  }

  if (trains.length === 0) {
    return (
      <section className="mx-auto mt-8 max-w-5xl px-4">
        <div className="rounded-xl border border-dashed border-gray-300 bg-white/70 px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            No trains found
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Try changing the origin, destination, or journey date.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto mt-8 max-w-5xl px-4 pb-12">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-semibold text-gray-900">
          Available trains
        </h2>
        <p className="text-xs text-gray-500">
          Seat availability can change. Seats are allocated after verified
          payment.
        </p>
      </div>

      <ul className="space-y-3">
        {trains.map((train) => {
          const soldOut = train.isSoldOut
          return (
            <li
              key={train.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <h3 className="text-base font-semibold text-gray-900">
                      {train.name}
                    </h3>
                    {train.number ? (
                      <span className="text-sm text-gray-500">
                        {train.number}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {train.origin}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {formatTrainDateTime(train.departureTime)}
                      </p>
                    </div>

                    <div className="flex flex-col items-center text-xs text-gray-500">
                      <span>{formatTrainDuration(train.durationMinutes)}</span>
                      <span className="mt-1 w-12 border-t border-gray-300 sm:w-20" />
                    </div>

                    <div className="min-w-0 text-right">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {train.destination}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {formatTrainDateTime(train.arrivalTime)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-4 lg:min-w-52 lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                  <div className="lg:text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      {formatTrainFare(train.fare)}
                    </p>
                    <p
                      className={`mt-1 text-xs font-medium ${
                        soldOut ? "text-red-600" : "text-gray-500"
                      }`}
                    >
                      {soldOut
                        ? "Sold out"
                        : `${train.seatsAvailable} seats available`}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={soldOut}
                    onClick={() => selectTrain(train.id)}
                    className="rounded-lg bg-[#005b39] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#00472d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005b39] disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {soldOut ? "Sold out" : "Select train"}
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
