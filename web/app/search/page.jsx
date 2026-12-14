import { SiteHeader } from "@/components/site-header"

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-[#f7f9f8]">
      <SiteHeader />
      <main
        aria-label="Train search"
        className="min-h-[calc(100svh-4rem)] border-t-4 border-[#005b39] bg-[radial-gradient(ellipse_at_top,rgba(0,91,57,0.08),transparent_55%)] md:min-h-[calc(100svh-4.5rem)]"
      />
    </div>
  )
}
