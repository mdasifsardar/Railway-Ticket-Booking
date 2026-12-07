import express, { type Request, type Response } from "express";
import { getAllTrains } from "./train.controller.ts";

export const trainRouter = express.Router();

trainRouter.get("/", getAllTrains);
