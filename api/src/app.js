import express from "express";
import { router } from "./routes/index.js";

const app = express();

// Lets controllers read JSON request bodies (req.body).
app.use(express.json());

app.use("/api/v1", router);

app.get("/", (req, res) => {
  res.send("Hello, Your Railway Ticket Server");
});

export default app;
