import { apiFetch } from "./api"

export function fetchTrains() {
  return apiFetch("/api/v1/trains")
}

export function fetchUpcomingTrains(filters = {}) {
  const query = new URLSearchParams()

  for (const field of ["origin", "destination", "date"]) {
    const value = filters[field]

    if (typeof value === "string" && value.trim()) {
      query.set(field, value.trim())
    }
  }

  const queryString = query.toString()
  const path = queryString
    ? `/api/v1/trains/upcoming?${queryString}`
    : "/api/v1/trains/upcoming"

  return apiFetch(path)
}

export function fetchUpcomingTrain(id) {
  return apiFetch(`/api/v1/trains/upcoming/${encodeURIComponent(id)}`)
}

export function createTrain(train) {
  return apiFetch("/api/v1/trains", {
    method: "POST",
    body: JSON.stringify(train),
  })
}
