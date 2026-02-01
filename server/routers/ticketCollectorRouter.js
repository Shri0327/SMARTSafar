import express from "express";
import {
  verifyVacantSeat,
  getSeatsForVerification,
  getTrainSeatsForTC,
  getCoachesForTrain,
  getCoachSeats,
  verifyPassenger,
  searchTrainsForTC,
  getTrainChart,
  markSeatAbsent,
  allocateSeat,
  getAssignedTrains,
  getPNRStatusForTC
} from "../controllers/ticketCollectorController.js";

import { authenticate, protectTC } from "../middlewares/auth.js";

const router = express.Router();

/* ---------- PROTECTION LAYER ---------- */
router.use(authenticate);   // verifies JWT
router.use(protectTC);      // ensures TC

/* ---------- TC ROUTES ---------- */
router.get("/assignments", getAssignedTrains);
router.get("/search", searchTrainsForTC);
router.get("/coaches", getCoachesForTrain);
router.get("/coaches/:coachId/seats", getCoachSeats);
router.post("/verify-passenger", verifyPassenger);
router.post("/mark-absent", markSeatAbsent);
router.post("/allocate-seat", allocateSeat);
router.get("/train-seats", getTrainSeatsForTC);
router.get("/chart", getTrainChart);
router.get("/seats", getSeatsForVerification);
router.post("/vacant-seat", verifyVacantSeat);
router.get("/pnr/:pnr", getPNRStatusForTC);

export default router;
