import type { Request, Response } from "express";
import { loadAllTrains } from "./train.service.ts";

export const getAllTrains = async (req: Request, res: Response) => {
  const trains = await loadAllTrains();
  res.send(trains);
};
