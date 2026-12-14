"use client"

import { ArrowLeftRight, ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function SearchWidget({
  overlapHero = true,
  initialSearch = {},
}) {
  const [activeTab, setActiveTab] = useState("book")
  const [search, setSearch] = useState({
    origin: initialSearch.origin ?? "",
    destination: initialSearch.destination ?? "",
    date: initialSearch.date ?? "",
    passengers: initialSearch.passengers ?? "1",
  })
  const router = useRouter()

  function updateSearch(field, value) {
    setSearch((currentSearch) => ({ ...currentSearch, [field]: value }))
  }

  function submitSearch(event) {
    event.preventDefault()

    const query = new URLSearchParams()

    Object.entries(search).forEach(([field, value]) => {
      if (value.trim()) query.set(field, value.trim())
    })

    const queryString = query.toString()
    router.push(queryString ? `/search?${queryString}` : "/search")
  }

  function swapStations() {
    setSearch((currentSearch) => ({
      ...currentSearch,
      origin: currentSearch.destination,
      destination: currentSearch.origin,
    }))
  }

  return (
    <section
      className={`relative z-20 mx-auto max-w-6xl px-4 ${overlapHero ? "-mt-24" : "mt-10"}`}
    >
      {/* Floating card */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-md">
        {/* Card header / tabs */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 pt-3.5">
          {/* Left tabs */}
          <div className="flex gap-1">
            {/* Book a seat tab (active by default) */}
            <button
              onClick={() => setActiveTab("book")}
              className={
                activeTab === "book"
                  ? "-mb-[1px] cursor-pointer border-b-2 border-[#0B5E38] pb-3.5 text-sm font-semibold text-gray-900"
                  : "-mb-[1px] cursor-pointer border-b-2 border-transparent pb-3.5 text-sm font-medium text-gray-500 hover:text-gray-900"
              }
            >
              Book a seat
            </button>

            {/* Find my booking tab */}
            <button
              onClick={() => setActiveTab("find")}
              className={
                activeTab === "find"
                  ? "-mb-[1px] cursor-pointer border-b-2 border-[#0B5E38] pb-3.5 text-sm font-semibold text-gray-900"
                  : "-mb-[1px] cursor-pointer border-b-2 border-transparent pb-3.5 text-sm font-medium text-gray-500 hover:text-gray-900"
              }
            >
              Find my booking
            </button>
          </div>

          {/* Right helper text */}
          <p className="hidden pb-3.5 text-xs text-gray-400 sm:block">
            One-way · up to 4 passengers per booking
          </p>
        </div>

        <form onSubmit={submitSearch}>
          {/* Search form row */}
          <div className="p-4 sm:p-5">
            {/* Keep the fields on one line at the same width as the reference. */}
            <div className="grid grid-cols-1 items-center gap-4 min-[900px]:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.15fr)_auto] min-[900px]:gap-3">
              {/* 1. From field */}
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-gray-400">
                  From
                </div>
                <input
                  aria-label="From station"
                  className="w-full min-w-0 bg-transparent text-[15px] leading-5 font-semibold text-gray-900 outline-none placeholder:font-normal placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-[#005b39]/30"
                  onChange={(event) =>
                    updateSearch("origin", event.target.value)
                  }
                  placeholder="Choose origin"
                  value={search.origin}
                />
              </div>

              {/* Swap button (centered between From & To) */}
              <button
                type="button"
                aria-label="Swap origin and destination"
                onClick={swapStations}
                className="mx-auto flex size-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              >
                <ArrowLeftRight className="size-3.5" />
              </button>

              {/* 2. To field */}
              <div className="min-w-0 min-[900px]:border-l min-[900px]:border-gray-200 min-[900px]:pl-3">
                <div className="text-[11px] font-medium text-gray-400">To</div>
                <input
                  aria-label="To station"
                  className="w-full min-w-0 bg-transparent text-[15px] leading-5 font-semibold text-gray-900 outline-none placeholder:font-normal placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-[#005b39]/30"
                  onChange={(event) =>
                    updateSearch("destination", event.target.value)
                  }
                  placeholder="Choose destination"
                  value={search.destination}
                />
              </div>
              {/* 3. Journey date field */}
              <div className="min-w-0 min-[900px]:border-l min-[900px]:border-gray-200 min-[900px]:pl-3">
                <div className="text-[11px] font-medium text-gray-400">
                  Journey date
                </div>
                <input
                  aria-label="Journey date"
                  className="w-full min-w-0 bg-transparent text-sm leading-5 font-semibold text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-[#005b39]/30"
                  onChange={(event) => updateSearch("date", event.target.value)}
                  type="date"
                  value={search.date}
                />
              </div>

              {/* 4. Passengers field */}
              <div className="min-w-0 min-[900px]:border-l min-[900px]:border-gray-200 min-[900px]:pl-3">
                <div className="text-[11px] font-medium text-gray-400">
                  Passengers
                </div>
                <input
                  aria-label="Passengers"
                  className="w-full min-w-0 bg-transparent text-[15px] leading-5 font-semibold text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-[#005b39]/30"
                  min="1"
                  onChange={(event) =>
                    updateSearch("passengers", event.target.value)
                  }
                  type="number"
                  value={search.passengers}
                />
              </div>

              {/* 5. Class field */}
              <div className="min-w-0 min-[900px]:border-l min-[900px]:border-gray-200 min-[900px]:pl-3">
                <div className="text-[11px] font-medium text-gray-400">
                  Class
                </div>
                <div>
                  <span className="block truncate text-[15px] leading-5 font-semibold text-gray-900">
                    One fare
                  </span>
                </div>
              </div>

              {/* 6. Submit CTA button */}
              <div className="min-w-0">
                <button
                  type="submit"
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B5E38] px-5 text-sm font-medium whitespace-nowrap text-white hover:bg-[#094B2D] min-[900px]:w-auto"
                >
                  Search trains
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  )
}
