import express from "express";
import {
  verifyVacantSeat,
  getSeatsForVerification,
  getTrainSeatsForTC,
  loginTicketCollector,
  getCoachesForTrain,
  getCoachSeats,
  verifyPassenger,
  searchTrainsForTC,
  getTrainChart,
  markSeatAbsent,
  allocateSeat,
  getAssignedTrains,
} from "../controllers/ticketCollectorController.js";
import { protectTC } from "../middlewares/auth.js";

const router = express.Router();

console.log("DEBUG ROUTER: getAssignedTrains is", getAssignedTrains);

router.post("/login", loginTicketCollector);

// Protected Routes
router.use(protectTC);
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

export default router;
