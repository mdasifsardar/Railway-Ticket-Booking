import { db } from "../../config/db.js";

// The three roles used across the whole app.
export const USER_ROLES = ["passenger", "operator", "admin"];

// This is the shape better-auth stores in the "user" collection:
// { _id, name, email, role, createdAt, updatedAt }
export const userCollection = db.collection("user");

// Small guard so the controller does not trust req.body.role.
export function isUserRole(value) {
  return value === "passenger" || value === "operator" || value === "admin";
}
