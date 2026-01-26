import express from "express";
import TrainController from "../controllers/trainController.js";

const router = express.Router();
const trainController = new TrainController();

router.get("/between", trainController.listTrainsBetweenStations);
router.get("/search", trainController.searchTrains);
router.get("/:trainId/fare", trainController.getFare);

router.get("/:trainId/route", trainController.getTrainRoute);

router.get("/:trainId/classes", trainController.getTrainClasses);
router.get("/:trainId/seats/available", trainController.getAvailableSeats);

export default router;
