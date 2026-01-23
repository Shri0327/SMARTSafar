import express from "express";
import { searchStations } from "../controllers/stations.controller.js";

const router = express.Router();

router.get("/", searchStations);

export default router;
