import express from "express";
import { getTrainStatus, getTrainList } from "../controllers/scrape.controller.js";

const router = express.Router();

router.get("/trains", getTrainList);
router.get("/train/:trainNo", getTrainStatus);

export default router;
