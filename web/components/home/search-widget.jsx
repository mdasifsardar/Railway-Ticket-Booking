import { ArrowLeftRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

// Inline Button component - simple button element
const Button = ({ className, children, type = "button", ...props }) => {
  return (
    <button className={className} type={type} {...props}>
      {children}
    </button>
  )
}

export default function SearchWidget() {
  const [activeTab, setActiveTab] = useState("book")
  const router = useRouter()

  return (
    <section
      className="relative z-20 max-w-5xl mx-auto px-4 -mt-24"
    >
      {/* Floating card */}
      <div className="bg-white rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-gray-100 overflow-hidden">
        {/* Card header / tabs */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 pt-3.5">
          {/* Left tabs */}
          <div className="flex gap-1">
            {/* Book a seat tab (active by default) */}
            <button
              onClick={() => setActiveTab("book")}
              className={activeTab === "book"
                ? "pb-3.5 text-sm font-semibold text-gray-900 border-b-2 border-[#0B5E38] -mb-[1px] cursor-pointer"
                : "pb-3.5 text-sm font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent -mb-[1px] cursor-pointer"
              }
            >
              Book a seat
            </button>

            {/* Find my booking tab */}
            <button
              onClick={() => setActiveTab("find")}
              className={activeTab === "find"
                ? "pb-3.5 text-sm font-semibold text-gray-900 border-b-2 border-[#0B5E38] -mb-[1px] cursor-pointer"
                : "pb-3.5 text-sm font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent -mb-[1px] cursor-pointer"
              }
            >
              Find my booking
            </button>
          </div>

          {/* Right helper text */}
          <p className="hidden sm:block pb-3.5 text-xs text-gray-400">
            One-way · up to 4 passengers per booking
          </p>
        </div>

        {/* Search form row */}
        <div className="p-4 sm:p-5">
          {/* Keep the fields on one line at the same width as the reference. */}
          <div
            className="grid grid-cols-1 items-center gap-4 min-[900px]:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.15fr)_auto] min-[900px]:gap-3"
          >

            {/* 1. From field */}
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-gray-400">From</div>
              <div>
                <span className="block truncate text-[15px] font-semibold leading-5 text-gray-900">
                  Dhaka
                </span>
                <span className="block truncate text-xs leading-4 text-gray-500">Kamalapur</span>
              </div>
            </div>

            {/* Swap button (centered between From & To) */}
            <button
              type="button"
              className="size-8 rounded-full border border-gray-200 bg-white text-gray-500 hover:text-gray-900 hover:bg-gray-50 flex items-center justify-center mx-auto cursor-pointer"
            >
              <ArrowLeftRight className="size-3.5" />
            </button>

            {/* 2. To field */}
            <div className="min-w-0 min-[900px]:border-l min-[900px]:border-gray-200 min-[900px]:pl-3">
              <div className="text-[11px] font-medium text-gray-400">To</div>
              <div>
                <span className="block truncate text-[15px] font-semibold leading-5 text-gray-900">
                  Sylhet
                </span>
                <span className="block truncate text-xs leading-4 text-gray-400">
                  সিলেট
                </span>
              </div>
            </div>

            {/* 3. Journey date field */}
            <div className="min-w-0 min-[900px]:border-l min-[900px]:border-gray-200 min-[900px]:pl-3">
              <div className="text-[11px] font-medium text-gray-400">Journey date</div>
              <div>
                <span className="block truncate text-[15px] font-semibold leading-5 text-gray-900">
                  Choose a date
                </span>
              </div>
            </div>

            {/* 4. Passengers field */}
            <div className="min-w-0 min-[900px]:border-l min-[900px]:border-gray-200 min-[900px]:pl-3">
              <div className="text-[11px] font-medium text-gray-400">Passengers</div>
              <div>
                <span className="block truncate text-[15px] font-semibold leading-5 text-gray-900">
                  1 passenger
                </span>
                <span className="block truncate text-xs leading-4 text-gray-500">Up to 4</span>
              </div>
            </div>

            {/* 5. Class field */}
            <div className="min-w-0 min-[900px]:border-l min-[900px]:border-gray-200 min-[900px]:pl-3">
              <div className="text-[11px] font-medium text-gray-400">Class</div>
              <div>
                <span className="block truncate text-[15px] font-semibold leading-5 text-gray-900">One fare</span>
              </div>
            </div>

            {/* 6. Submit CTA button */}
            <div className="min-w-0">
              <Button
                type="button"
                onClick={() => router.push("/search")}
                className="h-12 w-full px-5 rounded-lg bg-[#0B5E38] hover:bg-[#094B2D] text-white text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap min-[900px]:w-auto"
              >
                Search trains
                <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 5L11 5V3h4v4h-4v2l2 2L9 7V5Z" />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
