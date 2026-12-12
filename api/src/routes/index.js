import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.js";
import { trainRouter } from "../modules/train/train.routes.js";
import { userRouter } from "../modules/user/user.routes.js";

export const router = Router();

router.use("/availability", availabilityRouter);
router.use("/trains", trainRouter);
router.use("/users", userRouter);
