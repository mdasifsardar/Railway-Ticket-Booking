// import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Train {
  _id: string;
  name: string;
  number: string; // train number, e.g. "SB-701"
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  timeZone: string; // e.g. "Asia/Dhaka"
  fare: number;
  capacity: number;
  confirmedCount: number;
  createdAt: string;
  updatedAt: string;
}

export const trainCollection = db.collection<Train>("trains");
