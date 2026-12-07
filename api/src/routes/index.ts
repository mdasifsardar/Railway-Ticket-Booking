import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { trainRouter } from "../modules/train/train.routes.ts";

export const router = Router();

router.use("/availability", availabilityRouter);
router.use("/trains", trainRouter);
