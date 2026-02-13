import express from "express";
import StationController from "../controllers/stationController.js";

const router = express.Router();
const stationController = new StationController();

router.get("/", stationController.searchStations);

export default router;
