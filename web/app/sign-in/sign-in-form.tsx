"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"

export function SignInForm() {
  //        State
  const [showPassword, setShowPassword] = useState(false)

  //      SignIn
  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const user = {
      email: String(formData.get("email")),
      password: String(formData.get("password")),
    }

    const { data, error } = await authClient.signIn.email({
      ...user,
      callbackURL: "/",
    })
  }

  return (
    <div>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">
        Log in to your account
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Use the email address you registered with.
      </p>

      <form onSubmit={handleSignIn} className="mt-6">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              className="h-11 px-3 text-[0.9375rem]"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                className="h-11 px-3 pr-11 text-[0.9375rem]"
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
          </Field>

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full cursor-pointer text-sm"
          >
            Log in
          </Button>
        </FieldGroup>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        New to RailBondhu?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        No password recovery is available yet.
      </p>
    </div>
  )
}
