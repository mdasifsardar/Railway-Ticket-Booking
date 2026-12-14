import { apiFetch } from "./api"

export function fetchUsers() {
  return apiFetch("/api/v1/users")
}

export function patchUserRole(id, role) {
  return apiFetch(`/api/v1/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  })
}
