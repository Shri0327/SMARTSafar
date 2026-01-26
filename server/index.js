import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import userRouter from "./routers/userRouter.js";
import scrapeRouter from "./routers/scrapeRouter.js";
import trainRouter from "./routers/trainRouter.js";
import stationRouter from "./routers/stationRouter.js";
import ticketCollectorRouter from "./routers/ticketCollectorRouter.js";
import bookingRouter from "./routers/bookingRouter.js"; // 

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", userRouter);
app.use("/scrape", scrapeRouter);
app.use("/trains", trainRouter);
app.use("/bookings", bookingRouter);          // 
app.use("/stations", stationRouter);
app.use("/ticket-collectors", ticketCollectorRouter);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚆 Server running on port ${PORT}`);
});
