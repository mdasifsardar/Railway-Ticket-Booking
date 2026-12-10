import type { Metadata } from "next"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "./sign-up-form"

export const metadata: Metadata = {
  title: "Create your account — Railbondhu",
  description:
    "Create a passenger account to book intercity train tickets across Bangladesh.",
}

export default function SignUpPage() {
  return (
    <AuthShell>
      <SignUpForm />
    </AuthShell>
  )
}
