import { db } from "../../config/db.js";

// Shape of a document in the "trains" collection:
// {
//   _id, name, number, origin, destination,
//   departureTime, arrivalTime, timeZone,
//   fare, capacity, confirmedCount, createdAt, updatedAt
// }
export const trainCollection = db.collection("trains");
