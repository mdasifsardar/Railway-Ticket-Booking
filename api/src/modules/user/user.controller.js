import { ObjectId } from "mongodb";

import { isUserRole } from "./user.model.js";
import { changeUserRole, listUsers } from "./user.service.js";

// GET /api/v1/users
export async function getUsers(_req, res) {
  try {
    const users = await listUsers();
    res.json({ data: users });
  } catch (error) {
    console.error("Could not load users:", error);
    res.status(500).json({
      error: { code: "INTERNAL", message: "Could not load users." },
    });
  }
}

// PATCH /api/v1/users/:id/role
//
// TODO: protect this route with an admin session once auth is shared
// with this Express API. The Next.js dashboard already hides it from
// non-admins, but an API must never rely on the UI for that.
export async function patchUserRole(req, res) {
  const id = req.params.id;
  const role = req.body?.role;

  if (typeof id !== "string" || !ObjectId.isValid(id)) {
    res.status(400).json({
      error: { code: "INVALID_ID", message: "User id is not valid." },
    });
    return;
  }

  if (!isUserRole(role)) {
    res.status(422).json({
      error: {
        code: "VALIDATION_FAILED",
        message: "Role must be passenger, operator or admin.",
      },
    });
    return;
  }

  try {
    const user = await changeUserRole(id, role);

    if (!user) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "User not found." },
      });
      return;
    }

    res.json({
      data: {
        id,
        name: user.name,
        email: user.email,
        role: user.role ?? "passenger",
      },
    });
  } catch (error) {
    console.error("Could not change the user role:", error);
    res.status(500).json({
      error: { code: "INTERNAL", message: "Could not change the user role." },
    });
  }
}
