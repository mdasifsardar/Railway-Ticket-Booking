import express from "express";

import { authenticate, authorize } from "../../middleware/auth.js";
import {
  getPublicUpcomingTrains,
  getPublicUpcomingTrain,
  getTrain,
  getTrains,
  patchTrain,
  postTrain,
  removeTrain,
} from "./train.controller.js";

export const trainRouter = express.Router();

// Public upcoming trains. Route and journey-date filters are optional.
trainRouter.get("/upcoming", getPublicUpcomingTrains);
trainRouter.get("/upcoming/:id", getPublicUpcomingTrain);

// Every train route needs a signed-in operator (or admin).
trainRouter.use(authenticate, authorize("operator", "admin"));

trainRouter.get("/", getTrains);
trainRouter.post("/", postTrain);
trainRouter.get("/:id", getTrain);
trainRouter.patch("/:id", patchTrain);
trainRouter.delete("/:id", removeTrain);
