"use server"

import { revalidatePath } from "next/cache"

import { getRole, isRole } from "@/lib/roles"
import { getSession } from "@/lib/session"
import { patchUserRole } from "@/lib/users-api"

export async function updateUserRole(_previousState, formData) {
  const session = await getSession()

  if (!session) {
    return {
      status: "error",
      message: "Your session ended. Please log in again.",
    }
  }

  // Only admins can change roles. The Express API still needs its own
  // admin check (see the TODO in api/src/modules/user/user.controller.js).
  if (getRole(session.user.role) !== "admin") {
    return { status: "error", message: "Only admins can change roles." }
  }

  const userId = String(formData.get("userId") ?? "")
  const role = String(formData.get("role") ?? "")

  if (!isRole(role)) {
    return { status: "error", message: "Choose a valid role." }
  }

  if (userId === session.user.id) {
    return { status: "error", message: "You cannot change your own role." }
  }

  try {
    await patchUserRole(userId, role)
    revalidatePath("/dashboard/users")
    return { status: "success", message: `Role changed to ${role}.` }
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Could not change the role.",
    }
  }
}
