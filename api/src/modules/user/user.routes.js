import express from "express";

import { getUsers, patchUserRole } from "./user.controller.js";

export const userRouter = express.Router();

userRouter.get("/", getUsers);
userRouter.patch("/:id/role", patchUserRole);
