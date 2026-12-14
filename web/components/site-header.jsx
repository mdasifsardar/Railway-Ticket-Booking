"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut, TrainFront } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const navLinks = [
  { label: "Search trains", href: "/search" },
  { label: "Popular routes", href: "#" },
  { label: "How it works", href: "#" },
  { label: "Help", href: "#" },
]

export function SiteHeader() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [isSigningOut, setIsSigningOut] = useState(false)

  const user = session?.user

  async function handleSignOut() {
    setIsSigningOut(true)

    try {
      await authClient.signOut()
      router.refresh()
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto grid h-16 max-w-[78rem] grid-cols-[1fr_auto_1fr] items-center gap-6 px-5 sm:px-8 md:h-[4.5rem]">
        <Link
          href="/"
          className="flex w-fit items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[0.7rem] bg-primary text-primary-foreground">
            <TrainFront className="size-5" aria-hidden="true" />
          </span>
          <span className="text-[1.05rem] font-semibold tracking-tight">
            RailBondhu
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 md:flex lg:gap-9"
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-md text-[0.95rem] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 justify-self-end">
          {isPending ? (
            <span
              className="size-10 animate-pulse rounded-full bg-muted"
              aria-hidden="true"
            />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-lg px-3 py-2 text-[0.95rem] font-medium text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                Dashboard
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
                >
                  <Avatar size="lg">
                    {user.image ? (
                      <AvatarImage src={user.image} alt="" />
                    ) : null}
                    <AvatarFallback className="bg-primary/10 text-[0.8rem] font-semibold text-primary">
                      {user.name
                        .split(" ")
                        .map((word) => word[0])
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-64 p-2">
                  <div className="px-1.5 py-1">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>

                  <DropdownMenuSeparator />

                  <Button
                    type="button"
                    variant="danger"
                    className="w-full cursor-pointer justify-start"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    aria-busy={isSigningOut}
                  >
                    <LogOut aria-hidden="true" />
                    {isSigningOut ? "Signing out\u2026" : "Sign out"}
                  </Button>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-lg px-3 py-2 text-[0.95rem] font-medium text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                Log in
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 px-4 text-[0.95rem] font-medium"
                )}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
