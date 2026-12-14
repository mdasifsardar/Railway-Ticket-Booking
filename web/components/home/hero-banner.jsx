import Image from 'next/image'

export default function HeroBanner() {
  return (
    <section
      className="relative w-full md:min-h-[600px] min-h-[540px] overflow-hidden flex items-center justify-center text-center px-4 pt-14 pb-32"
    >
      {/* Background image with scrim overlay */}
      <div className="absolute inset-0">
        <Image
          src="/images/Hero.png"
          alt="Train window view"
          className="w-full h-full object-cover object-center"
          fill
          priority
        />
        <div
          className="bg-gradient-to-b from-black/50 via-black/40 to-black/60 absolute inset-0"
        />
      </div>

      {/* Centered hero content */}
      <div className="relative z-10 max-w-2xl mx-auto text-center">
        <h1 className="text-4xl sm:text-5xl md:text-[3.75rem] font-bold tracking-tight text-white leading-[1.1] mb-2">
          Book your Bangladesh
          <span className="block text-white">train seat in minutes.</span>
        </h1>

        <p className="mt-4 max-w-xl text-sm sm:text-base text-white/90 leading-relaxed">
          Find an intercity train, check its available seats, and pay securely online.
        </p>

        {/* Payment methods row */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-medium text-white/90 mr-1">Pay with</span>

          {/* bKash logo (local) */}
          <span className="h-6 px-2.5 rounded-[4px] bg-white shadow-xs inline-flex items-center justify-center">
            <img
              src="/images/bKash_logo.png"
              alt="bKash"
              className="size-5"
            />
          </span>

          {/* Nagad logo (local) */}
          <span className="h-6 px-2.5 rounded-[4px] bg-white shadow-xs inline-flex items-center justify-center">
            <img
              src="/images/Nagad_logo.png"
              alt="Nagad"
              className="size-5"
            />
          </span>

          {/* Rocket logo (local) */}
          <span className="h-6 px-2.5 rounded-[4px] bg-white shadow-xs inline-flex items-center justify-center">
            <img
              src="/images/Rocket_logo.png"
              alt="Rocket"
              className="size-5"
            />
          </span>

          {/* VISA - inline fallback (local icon missing) */}
          <span className="h-6 px-2.5 rounded-[4px] bg-white shadow-xs inline-flex items-center justify-center text-[11px] font-bold">
            VISA
          </span>

          {/* Mastercard - inline fallback (local icon missing) */}
          <span className="h-6 px-2.5 rounded-[4px] bg-[#F79E1B] shadow-xs inline-flex items-center justify-center text-white text-[11px] font-bold">
            Mastercard
          </span>
        </div>

        {/* Trust micro-checks row */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-xs text-white/90">
          <span>✓ Seats allocated after verified payment</span>
          <span>✓ Tickets confirmed on screen</span>
        </div>
      </div>
    </section>
  )
}
