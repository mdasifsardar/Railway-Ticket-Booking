import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "./sign-up-form"

export const metadata = {
  title: "Create your account — RailBondhu",
  description:
    "Create a passenger account to book intercity train tickets across Bangladesh.",
}

function getSafeCallbackURL(value) {
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  ) {
    return value
  }

  return "/"
}

export default async function SignUpPage({ searchParams }) {
  const params = await searchParams
  const callbackURL = getSafeCallbackURL(params?.callbackURL)
  const signInHref =
    callbackURL === "/"
      ? "/sign-in"
      : `/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`

  return (
    <AuthShell>
      <SignUpForm callbackURL={callbackURL} signInHref={signInHref} />
    </AuthShell>
  )
}
