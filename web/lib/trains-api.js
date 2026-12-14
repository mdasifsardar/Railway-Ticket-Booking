import { apiFetch } from "./api"

export function fetchTrains() {
  return apiFetch("/api/v1/trains")
}

export function createTrain(train) {
  return apiFetch("/api/v1/trains", {
    method: "POST",
    body: JSON.stringify(train),
  })
}
