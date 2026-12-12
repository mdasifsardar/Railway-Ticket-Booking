import { loadAllTrains } from "./train.service.js";

export const getAllTrains = async (req, res) => {
  const trains = await loadAllTrains();
  res.send(trains);
};
