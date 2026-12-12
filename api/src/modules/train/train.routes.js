import express from "express";
import { getAllTrains } from "./train.controller.js";

export const trainRouter = express.Router();

trainRouter.get("/", getAllTrains);
