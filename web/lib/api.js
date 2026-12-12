// Small fetch wrapper for the Express API in the root "api" folder.
// It runs on the Next.js server only (pages and server actions),
// so the browser never talks to the Express server directly.
const API_URL = process.env.API_URL ?? "http://localhost:5000"

export async function apiFetch(path, init) {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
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
