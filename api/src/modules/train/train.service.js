import { trainCollection } from "./train.model.js";

export const loadAllTrains = async () => {
  const cursor = trainCollection.find();
  return cursor.toArray();
};
