import { ObjectId } from "mongodb";

import { isUserRole } from "./user.model.js";
import { changeUserRole, listUsers } from "./user.service.js";

function sendError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

export async function getUsers(req, res) {
  try {
    const users = await listUsers();
    res.json(users);
  } catch (error) {
    console.error("Could not load users:", error);
    sendError(res, 500, "INTERNAL", "Could not load users.");

    res.status(500);
  }
}

export async function patchUserRole(req, res) {
  const { id } = req.params;
  const role = req.body?.role;

  if (!ObjectId.isValid(id)) {
    sendError(res, 400, "INVALID_ID", "User id is not valid.");
    return;
  }

  if (!isUserRole(role)) {
    sendError(
      res,
      422,
      "VALIDATION_FAILED",
      "Role must be passenger, operator or admin.",
    );
    return;
  }

  try {
    const user = await changeUserRole(id, role);

    if (!user) {
      sendError(res, 404, "NOT_FOUND", "User not found.");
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
    sendError(res, 500, "INTERNAL", "Could not change the user role.");
  }
}
