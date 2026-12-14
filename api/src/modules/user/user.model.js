import { db } from "../../config/db.js";

export const userCollection = db.collection("user");

export function isUserRole(value) {
  return ["passenger", "operator", "admin"].includes(value);
}
