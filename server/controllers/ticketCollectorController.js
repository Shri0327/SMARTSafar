import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import * as ticketCollectorModel from "../models/ticketCollectorModel.js";

dotenv.config();

const SECRET = process.env.JWT_SECRET;

/**
 * Ticket Collector Login
 */
export const loginTicketCollector = async (req, res, next) => {
  try {
    const { employeeCode, password } = req.body;

    const tc =
      await ticketCollectorModel.findTicketCollectorByCode(employeeCode);

    if (!tc) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // ⚠️ TEMP password check (replace with bcrypt later)
    if (password !== tc.password_hash) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 🔐 GENERATE JWT
    const token = jwt.sign(
      {
        tcId: tc.tc_id,
        employeeCode: tc.employee_code,
      },
      SECRET,
      { expiresIn: "8h" }
    );

    // ✅ SEND TOKEN TO CLIENT
    res.json({
      message: "Ticket Collector logged in successfully",
      ticketCollectorId: tc.tc_id,
      token,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Mark a seat as vacant (TC verification)
 */
export const verifyVacantSeat = async (req, res, next) => {
  try {
    const { seatId, stationId, journeyDate } = req.body;
    const ticketCollectorId = req.ticketCollector.tcId;

    await ticketCollectorModel.markSeatVacant(
      ticketCollectorId,
      seatId,
      stationId,
      journeyDate
    );

    res.json({ message: "Seat marked vacant successfully" });
  } catch (err) {
    next(err);
  }
};

/**
 * Get seats pending TC verification
 */
export const getSeatsForVerification = async (req, res, next) => {
  try {
    const { trainId, journeyDate } = req.query;

    const seats =
      await ticketCollectorModel.getSeatsToVerify(trainId, journeyDate);

    res.json(seats);
  } catch (err) {
    next(err);
  }
};
/**
 * Get ALL seats of a selected train (TC inspection)
 */
export const getTrainSeatsForTC = async (req, res, next) => {
  try {
    const { trainId, journeyDate } = req.query;

    const seats =
      await ticketCollectorModel.getAllSeatsOfTrain(
        trainId,
        journeyDate
      );

    res.json(seats);
  } catch (err) {
    next(err);
  }
};
