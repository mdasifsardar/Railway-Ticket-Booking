import Link from "next/link"

import { SiteHeader } from "@/components/site-header"
import BookTrainButton from "@/components/booking/book-train-button"
import { fetchUpcomingTrain } from "@/lib/trains-api"
import {
  formatTrainDateTime,
  formatTrainDuration,
  formatTrainFare,
} from "@/lib/train-format"

function getSafeReturnTo(value) {
  if (
    typeof value === "string" &&
    (value === "/search" || value.startsWith("/search?"))
  ) {
    return value
  }

  return "/search"
}

export default async function TrainDetailPage({ params, searchParams }) {
  const { id } = await params
  const query = await searchParams
  const returnTo = getSafeReturnTo(query?.returnTo)
  let train = null

  try {
    const response = await fetchUpcomingTrain(id)
    train = response.data
  } catch {
    // The back link remains available if the schedule is no longer bookable.
  }

  return (
    <div className="min-h-screen bg-[#f7f9f8]">
      <SiteHeader />
      <main className="min-h-[calc(100svh-4rem)] bg-[radial-gradient(ellipse_at_top,rgba(0,91,57,0.08),transparent_55%)] py-8 md:min-h-[calc(100svh-4.5rem)] md:py-12">
        <div className="mx-auto max-w-6xl px-4">
          <Link
            href={returnTo}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#005b39] hover:underline"
          >
            <span aria-hidden="true">←</span> Back to search results
          </Link>

          {train ? (
            <article className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#005b39]">
                    Train details
                  </p>
                  <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900">
                    {train.name}
                  </h1>
                  {train.number ? (
                    <p className="mt-1 text-sm text-gray-500">{train.number}</p>
                  ) : null}
                </div>
                <p className="text-xl font-semibold text-gray-900">
                  {formatTrainFare(train.fare)}
                  <span className="ml-1 text-sm font-normal text-gray-500">
                    per seat
                  </span>
                </p>
              </div>

              <div className="mt-8 grid gap-5 border-y border-gray-100 py-6 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                <div>
                  <p className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    From
                  </p>
                  <p className="mt-1 text-lg font-semibold text-gray-900">
                    {train.origin}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {formatTrainDateTime(train.departureTime, {
                      longDate: true,
                    })}
                  </p>
                </div>

                <div className="text-sm text-gray-500 sm:text-center">
                  <span className="hidden sm:block">Journey time</span>
                  <span className="font-medium text-gray-700">
                    {formatTrainDuration(train.durationMinutes)}
                  </span>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    To
                  </p>
                  <p className="mt-1 text-lg font-semibold text-gray-900">
                    {train.destination}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {formatTrainDateTime(train.arrivalTime, {
                      longDate: true,
                    })}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm text-gray-600">
                {train.seatsAvailable > 0
                  ? `${train.seatsAvailable} seats currently available. Availability can change; seats are allocated after verified payment.`
                  : "This train is sold out."}
              </p>

              {train.seatsAvailable > 0 ? (
                <BookTrainButton
                  trainId={train.id}
                  returnTo={returnTo}
                  className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#005b39] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00472d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005b39]"
                >
                  Continue to passenger details
                </BookTrainButton>
              ) : null}
            </article>
          ) : (
            <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h1 className="text-xl font-semibold text-gray-900">
                Train unavailable
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                This train may have departed or is no longer available. Return
                to search to choose another train.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
