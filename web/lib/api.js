import { headers } from "next/headers"

const API_URL = process.env.API_URL || "http://localhost:5000"

// The Express API is a separate deployment, so the better-auth cookie is
// forwarded by hand. Server components and server actions call this.
export async function apiFetch(path, init) {
  const cookie = (await headers()).get("cookie") ?? ""

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      cookie,
      ...init?.headers,
    },
    cache: "no-store",
  })

  const body = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(body?.error?.message ?? "The API request failed.")
  }

  return body
}
