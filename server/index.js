import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import userRouter from "./routers/userRouter.js";
import scrapeRouter from "./routers/scrapeRouter.js";
import listTrainsRouter from "./routers/listTrains.routes.js";
import stationRouter from "./routers/stations.routes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", userRouter);
app.use("/api/scrape", scrapeRouter);

// ✅ WORKING DRAFT APIs
app.use("/api/trains", listTrainsRouter);
app.use("/api/stations", stationRouter);

// ❌ REMOVE THIS (DO NOT USE)
// app.use("/api/train-routes", trainRoutesRouter);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚆 Server running on port ${PORT}`);
});
