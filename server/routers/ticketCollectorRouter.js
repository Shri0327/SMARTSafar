import express from "express";
import {
  loginTicketCollector,
  verifyVacantSeat,
  getSeatsForVerification,
  getTrainSeatsForTC
} from "../controllers/ticketCollectorController.js";

import { ticketCollectorAuth } from "../middlewares/auth.js";

const router = express.Router();

/**
 * Public TC routes
 */
router.post("/login", loginTicketCollector);

/**
 * Protected TC routes
 */
router.get("/train-seats", ticketCollectorAuth, getTrainSeatsForTC);
router.get("/seats", ticketCollectorAuth, getSeatsForVerification);
router.post("/vacant-seat", ticketCollectorAuth, verifyVacantSeat);

export default router;
