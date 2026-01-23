import express from "express";
import {
  listTrainsBetweenStations,
  getTrainRoute,
} from "../controllers/listTrains.controller.js";

const router = express.Router();

router.get("/between", listTrainsBetweenStations);
router.get("/:trainId/route", getTrainRoute);

export default router;
