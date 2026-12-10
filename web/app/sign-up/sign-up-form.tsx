"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { Eye, EyeOff, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"

export function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false)

  const handleSignUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const data = {
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      password: String(formData.get("password")),
    }

    console.log("After submit form =>", data)

    const { data: userData, error } = await authClient.signUp.email({
      ...data,
      callbackURL: "/",
    })

    console.log(userData)
  }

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

      <form onSubmit={handleSignUp} className="mt-6">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your Name"
              className="h-11 px-3 text-[0.9375rem]"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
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
                required
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Your password"
                minLength={8}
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
            <FieldDescription className="text-xs">
              At least 8 characters.
            </FieldDescription>
          </Field>

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full cursor-pointer text-sm"
          >
            Create account
          </Button>
        </FieldGroup>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        No password recovery is available yet. Keep your password somewhere
        safe.
      </p>
    </div>
  )
}
