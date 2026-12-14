import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "./sign-in-form"

export const metadata = {
  title: "Log in — RailBondhu",
  description: "Log in to your RailBondhu account.",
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

export default async function SignInPage({ searchParams }) {
  const params = await searchParams
  const callbackURL = getSafeCallbackURL(params?.callbackURL)
  const signUpHref =
    callbackURL === "/"
      ? "/sign-up"
      : `/sign-up?callbackURL=${encodeURIComponent(callbackURL)}`

  return (
    <AuthShell>
      <SignInForm callbackURL={callbackURL} signUpHref={signUpHref} />
    </AuthShell>
  )
}
