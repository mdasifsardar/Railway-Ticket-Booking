"use client"

import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"

export default function BookTrainButton({
  trainId,
  returnTo,
  children = "Book train",
  className,
  disabled = false,
}) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  function handleBookTrain() {
    const searchReturnTo =
      returnTo ?? `${window.location.pathname}${window.location.search}`
    const search = new URLSearchParams({ returnTo: searchReturnTo })
    const bookingUrl = `/checkout/${encodeURIComponent(trainId)}?${search.toString()}`

    if (session?.user) {
      router.push(bookingUrl)
      return
    }

    router.push(`/sign-in?callbackURL=${encodeURIComponent(bookingUrl)}`)
  }

  return (
    <button
      type="button"
      onClick={handleBookTrain}
      disabled={disabled || isPending}
      aria-busy={isPending}
      className={className}
    >
      {isPending ? "Checking account…" : children}
    </button>
  )
}
