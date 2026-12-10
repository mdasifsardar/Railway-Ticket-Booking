import type { Metadata } from "next"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "./sign-in-form"

export const metadata: Metadata = {
  title: "Sign in — Railbondhu",
  description: "Sign in to your Railbondhu account.",
}

export default function SignInPage() {
  return (
    <AuthShell>
      <SignInForm />
    </AuthShell>
  )
}
