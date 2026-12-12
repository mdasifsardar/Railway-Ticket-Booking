import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "./sign-up-form"

export const metadata = {
  title: "Create your account — RailBondhu",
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
