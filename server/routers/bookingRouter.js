import express from "express";
import BookingController from "../controllers/bookingController.js";
import {authenticate} from "../middlewares/auth.js";

const router = express.Router();
const bookingController = new BookingController();

// ✅ Protected checkout (user must be logged in)
router.post("/checkout", authenticate, bookingController.checkout);
router.get("/pnr/:pnr", authenticate, bookingController.getPNRStatus);
router.get("/my-bookings", authenticate, bookingController.getUserBookings);
router.post("/:pnr/cancel", authenticate, bookingController.cancelPNR);
router.post("/:pnr/missed", authenticate, bookingController.reportMissed);
router.get("/train-name/:trainId", authenticate, bookingController.getTrainNameById);

export default router;
