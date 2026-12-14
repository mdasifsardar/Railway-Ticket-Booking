import Link from "next/link"

import { SiteHeader } from "@/components/site-header"
import BookingForm from "@/components/booking/booking-form"
import { fetchUpcomingTrain } from "@/lib/trains-api"

function getSafeReturnTo(value) {
  if (
    typeof value === "string" &&
    (value === "/search" || value.startsWith("/search?"))
  ) {
    return value
  }

  return "/search"
}

export default async function CheckoutPage({ params, searchParams }) {
  const { scheduleId } = await params
  const query = await searchParams
  const returnTo = getSafeReturnTo(query?.returnTo)
  const trainDetailsQuery = new URLSearchParams({ returnTo })
  let train = null

  try {
    const response = await fetchUpcomingTrain(scheduleId)
    train = response.data
  } catch {
    // Keep the page useful when the schedule is no longer available.
  }

  return (
    <div className="min-h-screen bg-[#f7f9f8]">
      <SiteHeader />
      <main className="min-h-[calc(100svh-4rem)] bg-[radial-gradient(ellipse_at_top,rgba(0,91,57,0.08),transparent_55%)] py-8 md:min-h-[calc(100svh-4.5rem)] md:py-12">
        <div className="mx-auto max-w-6xl px-4">
          <Link
            href={`/trains/${encodeURIComponent(scheduleId)}?${trainDetailsQuery.toString()}`}
            className="text-sm font-medium text-[#005b39] hover:underline"
          >
            Back to train details
          </Link>

          {train ? (
            <BookingForm train={train} />
          ) : (
            <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h1 className="text-xl font-semibold text-gray-900">
                Train unavailable
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                This train may have departed or sold out. Return to search to
                choose another train.
              </p>
              <Link
                href={returnTo}
                className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#005b39] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#00472d]"
              >
                Search trains
              </Link>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
