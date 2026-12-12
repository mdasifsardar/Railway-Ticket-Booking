import express from "express";

export const availabilityRouter = express.Router();

availabilityRouter.get("/", (req, res) => {
  res.send("Server is available & upcoming!");
});
