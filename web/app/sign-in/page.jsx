import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "./sign-in-form"

export const metadata = {
  title: "Log in — RailBondhu",
  description: "Log in to your RailBondhu account.",
}

export default function SignInPage() {
  return (
    <AuthShell>
      <SignInForm />
    </AuthShell>
  )
}
