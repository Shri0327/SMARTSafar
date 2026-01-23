import express from "express";
import { searchTrains } from "../controllers/trainRoutes.controller.js";

const router = express.Router();

router.get("/search", searchTrains);

export default router;
