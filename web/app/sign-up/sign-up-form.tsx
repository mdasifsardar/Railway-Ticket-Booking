"use client"

import { useId, useState } from "react"
import Link from "next/link"
import { Eye, EyeOff, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const fieldClassName =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-[0.9375rem] text-foreground shadow-xs transition-[color,box-shadow,border-color] outline-none placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"

export function SignUpForm() {
  const id = useId()
  const nameId = `${id}-name`
  const emailId = `${id}-email`
  const passwordId = `${id}-password`
  const passwordHintId = `${id}-password-hint`

  const [showPassword, setShowPassword] = useState(false)

  return (
    <div>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">
        Create your account
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Book intercity train tickets across Bangladesh.
      </p>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-muted/60 px-3.5 py-3">
        <ShieldCheck
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          New accounts start as{" "}
          <span className="font-medium text-foreground">passenger</span>{" "}
          accounts, so you can start booking right away.
        </p>
      </div>

      <form
        className="mt-6 space-y-5"
        onSubmit={(event) => event.preventDefault()}
      >
        <div>
          <label htmlFor={nameId} className="mb-1.5 block text-sm font-medium">
            Full name
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Rahim Uddin"
            className={fieldClassName}
          />
        </div>

        <div>
          <label htmlFor={emailId} className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@example.com"
            className={fieldClassName}
          />
        </div>

        <div>
          <label
            htmlFor={passwordId}
            className="mb-1.5 block text-sm font-medium"
          >
            Password
          </label>
          <div className="relative">
            <input
              id={passwordId}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              aria-describedby={passwordHintId}
              placeholder="Your password"
              className={cn(fieldClassName, "pr-11")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <p
            id={passwordHintId}
            className="mt-1.5 text-xs text-muted-foreground"
          >
            At least 8 characters.
          </p>
        </div>

        <Button type="submit" size="lg" className="h-11 w-full text-sm">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        No password recovery is available yet. Keep your password somewhere
        safe.
      </p>
    </div>
  )
}
