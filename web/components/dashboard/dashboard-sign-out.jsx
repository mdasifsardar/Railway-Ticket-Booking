"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function DashboardSignOut({ compact = false }) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)

    try {
      await authClient.signOut()
      router.push("/")
      router.refresh()
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <Button
      type="button"
      variant="danger"
      size={compact ? "icon-sm" : "default"}
      className={
        compact ? "cursor-pointer" : "w-full cursor-pointer justify-start"
      }
      onClick={handleSignOut}
      disabled={isSigningOut}
      aria-label={compact ? "Sign out" : undefined}
      aria-busy={isSigningOut}
    >
      <LogOut aria-hidden="true" />
      {compact ? null : isSigningOut ? "Signing out\u2026" : "Sign out"}
    </Button>
  )
}
