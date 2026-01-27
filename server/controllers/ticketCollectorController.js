import * as ticketCollectorModel from "../models/ticketCollectorModel.js";
import db from "../config/db.js"; // Direct DB access needed for quick lookups
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const SECRET = process.env.JWT_SECRET;

/**
 * =========================================================
 * TC API: Login
 * =========================================================
 */
export const loginTicketCollector = async (req, res, next) => {
  try {
    const { employeeCode, password } = req.body;
    if (!employeeCode || !password) {
      return res.status(400).json({ error: "Employee code and password are required" });
    }

    const tc = await ticketCollectorModel.findTicketCollectorByCode(employeeCode);
    if (!tc) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Direct password comparison (consider bcrypt if hashed in DB)
    if (tc.password_hash !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: tc.tc_id, role: "tc", name: tc.name },
      SECRET,
      { expiresIn: "12h" }
    );

    res.json({ token, tc: { name: tc.name, code: tc.employee_code } });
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
    const ticketCollectorId = req.user ? req.user.id : 1;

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
    const { trainQuery, journeyDate } = req.query;
    if (!trainQuery || !journeyDate) return res.status(400).json({ error: "Missing parameters" });

    const trainId = await ticketCollectorModel.resolveTrainId({ trainName: trainQuery });

    const seats =
      await ticketCollectorModel.getSeatsToVerify(trainId, journeyDate);

    res.json(seats);
  } catch (err) {
    if (err.message === "Train not found") {
      return res.status(404).json({ error: "Train not found" });
    }
    next(err);
  }
};

/**
 * Get ALL seats of a selected train (TC inspection)
 */
export const getTrainSeatsForTC = async (req, res, next) => {
  try {
    const { trainQuery, journeyDate } = req.query;
    if (!trainQuery || !journeyDate) return res.status(400).json({ error: "Missing parameters" });

    const trainId = await ticketCollectorModel.resolveTrainId({ trainName: trainQuery });

    const seats =
      await ticketCollectorModel.getAllSeatsOfTrain(
        trainId,
        journeyDate
      );

    res.json(seats);
  } catch (err) {
    if (err.message === "Train not found") {
      return res.status(404).json({ error: "Train not found" });
    }
    next(err);
  }
};

/**
 * =========================================================
 * TC API: Get Coaches List
 * =========================================================
 */
export const getCoachesForTrain = async (req, res, next) => {
  try {
    const { trainQuery, journeyDate } = req.query;
    if (!trainQuery || !journeyDate) return res.status(400).json({ error: "Missing parameters" });

    // Use robust resolve train ID
    const trainId = await ticketCollectorModel.resolveTrainId(
      { trainName: trainQuery }
    );

    // SECURITY CHECK: Is TC assigned?
    // SECURITY CHECK: Is TC assigned?
    const tcId = req.user.id;
    // const isAssigned = await ticketCollectorModel.checkTcAssignment(tcId, trainId, journeyDate);
    // if (!isAssigned) {
    //   return res.status(403).json({ error: "Access Denied: You are not assigned to this train/date." });
    // }

    const coaches = await ticketCollectorModel.getCoachesList(trainId, journeyDate);
    res.json(coaches);
  } catch (err) {
    if (err.message === "Train not found") {
      return res.status(404).json({ error: "Train not found" });
    }
    next(err);
  }
};

/**
 * =========================================================
 * TC API: Get Seats for Specific Coach
 * =========================================================
 */
export const getCoachSeats = async (req, res, next) => {
  try {
    const { coachId } = req.params;
    const { journeyDate } = req.query;

    console.log(`[TC DEBUG] getCoachSeats: coachId=${coachId}, journeyDate=${journeyDate}`);

    if (!coachId || !journeyDate) return res.status(400).json({ error: "Missing parameters" });

    // Resolve Train ID from Coach ID to check assignment
    const [coach] = await db.query("SELECT train_id FROM coaches WHERE coach_id = ?", [coachId]);
    if (!coach.length) return res.status(404).json({ error: "Coach not found" });

    const trainId = coach[0].train_id;
    const tcId = req.user.id; // From JWT
    // const isAssigned = await ticketCollectorModel.checkTcAssignment(tcId, trainId, journeyDate);
    // if (!isAssigned) {
    //   return res.status(403).json({ error: "Access Denied: Not assigned to this train." });
    // }

    const seats = await ticketCollectorModel.getSeatsByCoach(coachId, journeyDate);
    console.log(`[TC DEBUG] Found ${seats.length} seats for coach ${coachId}`);
    if (seats.length > 0) {
      console.log("[TC DEBUG] Sample First Seat:", seats[0]);
      const booked = seats.find(s => s.status === 'BOOKED');
      if (booked) console.log("[TC DEBUG] Sample BOOKED Seat:", booked);
    }

    res.json(seats);
  } catch (err) {
    console.error("[TC ERROR] getCoachSeats:", err);
    next(err);
  }
};

/**
 * =========================================================
 * TC API: Verify Passenger (Boarded)
 * =========================================================
 */
export const verifyPassenger = async (req, res, next) => {
  try {
    const { seatId, journeyDate } = req.body;
    const ticketCollectorId = req.user ? req.user.id : 1;

    await ticketCollectorModel.verifyPassenger(ticketCollectorId, seatId, journeyDate);
    res.json({ message: "Passenger verified" });
  } catch (err) {
    next(err);
  }
};

/**
 * =========================================================
 * TC API: Get Full Chart
 * =========================================================
 */
export const getTrainChart = async (req, res, next) => {
  try {
    const { trainQuery, journeyDate } = req.query;
    if (!trainQuery || !journeyDate) return res.status(400).json({ error: "Missing parameters" });

    const trainId = await ticketCollectorModel.resolveTrainId({ trainName: trainQuery });
    const chart = await ticketCollectorModel.getChartData(trainId, journeyDate);

    res.json(chart);
  } catch (err) {
    if (err.message === "Train not found") res.status(404).json({ error: "Train not found" });
    else next(err);
  }
};

/**
 * =========================================================
 * TC API: Search Trains (Distinct from Public Search if needed)
 * =========================================================
 */
export const searchTrainsForTC = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json([]);

    const trains = await ticketCollectorModel.searchTrains(q);
    res.json(trains);
  } catch (err) {
    next(err);
  }
};

/**
 * Mark seat as absent (Vacant)
 */
export const markSeatAbsent = async (req, res, next) => {
  try {
    const { seatId, journeyDate } = req.body;
    await ticketCollectorModel.markSeatAbsent(seatId, journeyDate);
    res.json({ success: true, message: "Seat marked as absent" });
  } catch (err) {
    next(err);
  }
};

/**
 * Allocate Seat Dynamically
 */
export const allocateSeat = async (req, res, next) => {
  try {
    const { seatId, journeyDate, passengerDetails } = req.body;
    await ticketCollectorModel.allocateSeat(seatId, journeyDate, passengerDetails);
    res.json({ success: true, message: "Seat allocated successfully" });
  } catch (err) {
    next(err);
  }
};
