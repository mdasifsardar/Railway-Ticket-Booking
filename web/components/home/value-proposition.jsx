export default function ValueProposition() {
  return (
    <section className="bg-[#0B5E38] text-white pt-36 pb-24 -mt-16">
      <div className="mx-auto max-w-6xl px-4">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15] text-white mb-2">
              Built so the seat you pay for is
              <span className="block text-white">the seat you get.</span>
            </h2>
          </div>

          {/* Right caption */}
          <p className="text-sm text-white/80 md:text-right">Three promises behind every booking.</p>
        </div>

        {/* 3-Column Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Column 1: Never overbooked */}
          <div>
            {/* White mini-card */}
            <div className="bg-white rounded-xl p-4 h-[72px] flex items-center justify-between shadow-sm mb-5 text-gray-900">
              {/* Left: 3 mini seat squares */}
              <div className="flex gap-2">
                <div
                  className="size-7 rounded text-[11px] flex items-center justify-center bg-gray-100 text-gray-400"
                >
                  21
                </div>
                <div
                  className="size-7 rounded text-[11px] flex items-center justify-center bg-gray-100 text-gray-400"
                >
                  22
                </div>
                <div
                  className="size-7 rounded text-[11px] flex items-center justify-center bg-[#0B5E38] text-white font-semibold"
                >
                  23
                </div>
              </div>

              {/* Seat allocation happens after payment is verified. */}
              <div className="flex flex-col">
                <span className="text-xs font-bold text-gray-900">Seat assignment</span>
                <span className="text-[11px] text-gray-500">Allocated after payment</span>
              </div>
            </div>

            <h3 className="text-base font-semibold text-white mb-2">Never overbooked</h3>
            <p className="text-sm text-white/80 leading-relaxed">
              Seats are allocated only after payment is verified, with safeguards against overbooking.
            </p>
          </div>

          {/* Column 2: Secure payments */}
          <div>
            {/* White mini-card */}
            <div className="bg-white rounded-xl p-4 h-[72px] flex items-center justify-between shadow-sm mb-5 text-gray-900">
              {/* Left: bKash, Nagad, VISA logos/badges */}
              <div className="flex gap-2">
                {/* bKash */}
                <span className="size-5 flex items-center justify-center text-[10px] font-bold bg-[#E2136E] text-white rounded">
                  bKash
                </span>

                {/* Nagad */}
                <span className="size-5 flex items-center justify-center text-[10px] font-bold bg-[#ED1C24] text-white rounded">
                  Nagad
                </span>

                {/* VISA - using colored badge (local icon missing) */}
                <span className="size-5 flex items-center justify-center text-[10px] font-bold bg-[#1A1F71] text-white rounded">
                  VISA
                </span>
              </div>

              {/* Payment verification is handled by the server. */}
              <span className="text-xs font-semibold text-[#0B5E38]">
                Server verified
              </span>
            </div>

            <h3 className="text-base font-semibold text-white mb-2">Secure payments</h3>
            <p className="text-sm text-white/80 leading-relaxed">
              Card and mobile banking payments go through SSLCommerz and are verified on our server.
            </p>
          </div>

          {/* Column 3: Paperless tickets */}
          <div>
            {/* White mini-card */}
            <div className="bg-white rounded-xl p-4 h-[72px] flex items-center justify-between shadow-sm mb-5 text-gray-900">
              {/* PNR is shown after a booking is confirmed. */}
              <div className="flex flex-col">
                <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                  PNR
                </span>
                <span className="text-sm font-semibold text-gray-900">On confirmation</span>
              </div>

              {/* Ticket availability follows the approved on-screen flow. */}
              <span className="text-[11px] text-gray-500 text-right leading-tight">
                Available in your account
              </span>
            </div>

            <h3 className="text-base font-semibold text-white mb-2">Paperless tickets</h3>
            <p className="text-sm text-white/80 leading-relaxed">
              Your confirmed ticket and PNR are available in your account to show on your phone.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
