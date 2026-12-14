export const roles = ["passenger", "operator", "admin"]

export const isRole = (value) => {
  return roles.includes(value)
}

export const getRole = (value) => {
  return isRole(value) ? value : "passenger"
}
