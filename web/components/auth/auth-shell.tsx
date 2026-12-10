import Link from "next/link"
import { ArrowLeft, TrainFront } from "lucide-react"

const steps = [
  {
    title: "Search a route",
    detail: "Find an intercity train and pick a schedule that suits you.",
  },
  {
    title: "Pay securely",
    detail:
      "Check out with SSLCommerz. The fare is always calculated on the server.",
  },
  {
    title: "Travel with a seat",
    detail: "Your seat is allocated once the payment is confirmed.",
  },
]

function BrandMark({ tone = "light" }: { tone?: "light" | "dark" }) {
  const isDark = tone === "dark"

  return (
    <span className="flex items-center gap-2.5">
      <span
        className={
          isDark
            ? "flex size-8 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-white/15"
            : "flex size-8 items-center justify-center rounded-lg bg-accent text-primary"
        }
      >
        <TrainFront className="size-4" aria-hidden="true" />
      </span>
      <span
        className={
          isDark
            ? "text-[0.95rem] font-semibold tracking-tight text-white"
            : "text-[0.95rem] font-semibold tracking-tight text-foreground"
        }
      >
        Railbondhu
      </span>
    </span>
  )
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-deep px-12 py-10 lg:flex xl:px-16">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 480 900"
          preserveAspectRatio="none"
        >
          <path
            d="M -60 800 C 90 720 60 560 220 470 S 380 250 520 140"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.12"
            strokeWidth="1.5"
            strokeDasharray="2 10"
          />
          <path
            d="M -60 860 C 90 780 60 620 220 530 S 380 310 520 200"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.06"
            strokeWidth="1.5"
            strokeDasharray="2 10"
          />
        </svg>

        <Link
          href="/"
          className="relative w-fit rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-white/30"
        >
          <BrandMark tone="dark" />
        </Link>

        <div className="relative max-w-sm">
          <h2 className="text-3xl leading-[1.15] font-semibold tracking-tight text-balance text-white xl:text-[2.1rem]">
            The whole country, one ticket at a time.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            Book intercity trains across Bangladesh with a confirmed seat and a
            fare you can check.
          </p>

          <ol className="mt-10 space-y-6">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-white/20 font-mono text-[0.7rem] text-white/80"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{step.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/60">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p className="relative max-w-xs text-xs leading-relaxed text-white/45">
          No seat is held before payment. Seats are confirmed only after a
          verified payment.
        </p>
      </aside>

      <main className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between px-6 py-5 sm:px-8 lg:justify-end lg:px-12">
          <Link
            href="/"
            className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/30 lg:hidden"
          >
            <BrandMark />
          </Link>
          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 lg:inline-flex"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-6 pt-4 pb-14 sm:px-8 lg:px-12">
          <div className="w-full max-w-[26rem]">{children}</div>
        </div>
      </main>
    </div>
  )
}
