// Role helpers shared by server and client code.
export const ROLES = ["passenger", "operator", "admin"]

export function isRole(value) {
  return value === "passenger" || value === "operator" || value === "admin"
}

// Anything unknown falls back to the safest role.
export function getRole(value) {
  return isRole(value) ? value : "passenger"
}
