import express from "express";
import { getTrainStatus } from "../controllers/scrape.controller.js";

const router = express.Router();

router.get("/train/:trainNo", getTrainStatus);

export default router;
