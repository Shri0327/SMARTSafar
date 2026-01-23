import express from "express";
import TrainController from "../controllers/trainController.js";

const router = express.Router();
const trainController = new TrainController();

router.get("/between", trainController.listTrainsBetweenStations);
router.get("/:trainId/route", trainController.getTrainRoute);
router.get("/search", trainController.searchTrains);

export default router;
