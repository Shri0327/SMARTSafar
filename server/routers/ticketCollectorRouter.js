import express from "express";
import {
  verifyVacantSeat,
  getSeatsForVerification,
  getTrainSeatsForTC,
} from "../controllers/ticketCollectorController.js";

const router = express.Router();

router.get("/train-seats", getTrainSeatsForTC);
router.get("/seats", getSeatsForVerification);
router.post("/vacant-seat", verifyVacantSeat);

export default router;
