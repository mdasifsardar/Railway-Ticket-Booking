import { SiteHeader } from "@/components/site-header"
import HeroBanner from "@/components/home/hero-banner"
import SearchWidget from "@/components/home/search-widget"
import ValueProposition from "@/components/home/value-proposition"

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <HeroBanner />
      <SearchWidget />
      <ValueProposition />
    </main>
  )
}
