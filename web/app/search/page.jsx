import { SiteHeader } from "@/components/site-header"
import SearchWidget from "@/components/home/search-widget"
import TrainResults from "@/components/search/train-results"
import { fetchUpcomingTrains } from "@/lib/trains-api"

export default async function SearchPage({ searchParams }) {
  const params = await searchParams
  let response

  try {
    response = await fetchUpcomingTrains({
      origin: params?.origin,
      destination: params?.destination,
      date: params?.date,
    })
  } catch {
    response = null
  }

  const trainLoadFailed = !response
  const trains = Array.isArray(response?.data) ? response.data : []
  const trainCount = Number.isInteger(response?.meta?.total)
    ? response.meta.total
    : trains.length

  return (
    <div className="min-h-screen bg-[#f7f9f8]">
      <SiteHeader />
      <main
        aria-label="Train search"
        className="min-h-[calc(100svh-4rem)] bg-[radial-gradient(ellipse_at_top,rgba(0,91,57,0.08),transparent_55%)] md:min-h-[calc(100svh-4.5rem)]"
      >
        <div className="mx-auto max-w-5xl px-4 pt-8">
          <p
            aria-live="polite"
            className="rounded-lg border border-[#005b39]/15 bg-white px-5 py-3 text-sm font-medium text-[#005b39] shadow-sm"
          >
            {trainLoadFailed
              ? "Train count is temporarily unavailable."
              : `${trainCount} upcoming ${trainCount === 1 ? "train" : "trains"}`}
          </p>
        </div>
        <SearchWidget
          overlapHero={false}
          initialSearch={{
            origin: params?.origin ?? "",
            destination: params?.destination ?? "",
            date: params?.date ?? "",
            passengers: params?.passengers ?? "1",
          }}
        />
        {trainLoadFailed ? (
          <p className="mx-auto mt-8 max-w-5xl px-4 text-sm text-gray-600">
            Train details could not be loaded. Please try again shortly.
          </p>
        ) : (
          <TrainResults trains={trains} />
        )}
      </main>
    </div>
  )
}
