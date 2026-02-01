import * as ticketCollectorModel from "../models/ticketCollectorModel.js";
import db from "../config/db.js"; // Direct DB access needed for quick lookups

/* ===================== VERIFY VACANT SEAT ===================== */
export const verifyVacantSeat = async (req, res, next) => {
  try {
    const { seatId, stationId, journeyDate } = req.body;
    const ticketCollectorId = req.user ? req.user.id : 1;

    await ticketCollectorModel.markSeatVacant(
      ticketCollectorId,
      seatId,
      stationId,
      journeyDate,
    );
    res.json({ message: "Seat marked vacant successfully" });
  } catch (err) {
    next(err);
  }
};

/* ===================== SEATS FOR VERIFICATION ===================== */
export const getSeatsForVerification = async (req, res, next) => {
  try {
    const { trainQuery, journeyDate } = req.query;
    if (!trainQuery || !journeyDate)
      return res.status(400).json({ error: "Missing parameters" });

    const trainId = await ticketCollectorModel.resolveTrainId({
      trainName: trainQuery,
    });

    // Check Assignment
    // PATCH: Disabled for now
    // const ticketCollectorId = req.user ? req.user.id : 1;
    // const isAssigned = await ticketCollectorModel.checkTcAssignment(ticketCollectorId, trainId, journeyDate);
    // if (!isAssigned) return res.status(403).json({ error: "Access denied: You are not assigned to this train on this date." });

    const seats = await ticketCollectorModel.getSeatsToVerify(
      trainId,
      journeyDate,
    );
    res.json(seats);
  } catch (err) {
    if (err.message === "Train not found")
      return res.status(404).json({ error: "Train not found" });
    next(err);
  }
};

/* ===================== ALL TRAIN SEATS ===================== */
export const getTrainSeatsForTC = async (req, res, next) => {
  try {
    const { trainQuery, journeyDate } = req.query;
    if (!trainQuery || !journeyDate)
      return res.status(400).json({ error: "Missing parameters" });

    const trainId = await ticketCollectorModel.resolveTrainId({
      trainName: trainQuery,
    });

    // Check Assignment
    // PATCH: Disabled for now
    // const ticketCollectorId = req.user ? req.user.id : 1;
    // const isAssigned = await ticketCollectorModel.checkTcAssignment(ticketCollectorId, trainId, journeyDate);
    // if (!isAssigned) return res.status(403).json({ error: "Access denied: You are not assigned to this train on this date." });

    const seats = await ticketCollectorModel.getAllSeatsOfTrain(
      trainId,
      journeyDate,
    );
    res.json(seats);
  } catch (err) {
    if (err.message === "Train not found")
      return res.status(404).json({ error: "Train not found" });
    next(err);
  }
};

/* ===================== COACH LIST ===================== */
export const getCoachesForTrain = async (req, res, next) => {
  try {
    const { trainQuery, journeyDate } = req.query;
    if (!trainQuery || !journeyDate)
      return res.status(400).json({ error: "Missing parameters" });

    const trainId = await ticketCollectorModel.resolveTrainId({
      trainName: trainQuery,
    });

    // Check Assignment
    // PATCH: Disabled for now
    // const ticketCollectorId = req.user ? req.user.id : 1;
    // const isAssigned = await ticketCollectorModel.checkTcAssignment(ticketCollectorId, trainId, journeyDate);
    // if (!isAssigned) return res.status(403).json({ error: "Access denied: You are not assigned to this train on this date." });

    const train = await ticketCollectorModel.getTrainNameById(trainId);
    const coaches = await ticketCollectorModel.getCoachesList(
      trainId,
      journeyDate,
    );
    res.json({
      trainNumber: train.train_number,
      trainName: train.train_name,
      coaches,
    });
  } catch (err) {
    if (err.message === "Train not found")
      return res.status(404).json({ error: "Train not found" });
    next(err);
  }
};

/* ===================== COACH SEATS ===================== */
export const getCoachSeats = async (req, res, next) => {
  try {
    const { coachId } = req.params;
    const { journeyDate } = req.query;

    if (!coachId || !journeyDate)
      return res.status(400).json({ error: "Missing parameters" });

    const [coach] = await db.query(
      "SELECT train_id FROM coaches WHERE coach_id = ?",
      [coachId],
    );
    if (!coach.length)
      return res.status(404).json({ error: "Coach not found" });

    const seats = await ticketCollectorModel.getSeatsByCoach(
      coachId,
      journeyDate,
    );
    res.json(seats);
  } catch (err) {
    console.error("[TC ERROR] getCoachSeats:", err);
    next(err);
  }
};

/* ===================== VERIFY PASSENGER ===================== */
export const verifyPassenger = async (req, res, next) => {
  try {
    const { seatId, journeyDate } = req.body;
    const ticketCollectorId = req.user ? req.user.id : 1;

    await ticketCollectorModel.verifyPassenger(
      ticketCollectorId,
      seatId,
      journeyDate,
    );
    res.json({ message: "Passenger verified" });
  } catch (err) {
    next(err);
  }
};

/* ===================== TRAIN CHART ===================== */
export const getTrainChart = async (req, res, next) => {
  try {
    const { trainQuery, journeyDate } = req.query;
    if (!trainQuery || !journeyDate)
      return res.status(400).json({ error: "Missing parameters" });

    const trainId = await ticketCollectorModel.resolveTrainId({
      trainName: trainQuery,
    });

    const train = await ticketCollectorModel.getTrainNameById(trainId);

    const chart = await ticketCollectorModel.getChartData(trainId, journeyDate);

    res.json({
      trainNumber: train.train_number,
      trainName: train.train_name,
      chart
    });

  } catch (err) {
    if (err.message === "Train not found")
      return res.status(404).json({ error: "Train not found" });
    next(err);
  }
};


/* ===================== SEARCH TRAINS (RESTRICTED) ===================== */
export const searchTrainsForTC = async (req, res, next) => {
  try {
    const { q } = req.query;
    const ticketCollectorId = req.user ? req.user.id : 1;

    if (!q || q.length < 1) return res.json([]); // Allow searching with 1 char for "mine"

    const trains = await ticketCollectorModel.searchAllocatedTrains(
      ticketCollectorId,
      q,
    );
    res.json(trains);
  } catch (err) {
    next(err);
  }
};

/* ===================== GET ASSIGNED TRAINS ===================== */
export const getAssignedTrains = async (req, res, next) => {
  try {
    const employeeCode = req.user.sub; // from Spring JWT subject

    const tc =
      await ticketCollectorModel.findTicketCollectorByCode(employeeCode);

    if (!tc) {
      return res.status(404).json({ message: "TC not found" });
    }

    const trains = await ticketCollectorModel.getAssignedTrains(tc.tc_id);

    res.json(trains);
  } catch (err) {
    next(err);
  }
};

/* ===================== MARK SEAT ABSENT ===================== */
export const markSeatAbsent = async (req, res, next) => {
  try {
    const { seatId, journeyDate } = req.body;
    await ticketCollectorModel.markSeatAbsent(seatId, journeyDate);
    res.json({ success: true, message: "Seat marked as absent" });
  } catch (err) {
    next(err);
  }
};

/* ===================== ALLOCATE SEAT (FIXED) ===================== */
export const allocateSeat = async (req, res, next) => {
  try {
    const { seatId, journeyDate, passengerDetails } = req.body;

    if (!seatId || !journeyDate) {
      return res
        .status(400)
        .json({ error: "seatId and journeyDate are required" });
    }

    if (!passengerDetails || !passengerDetails.name) {
      return res
        .status(400)
        .json({ error: "Valid passenger details required" });
    }

    const result = await ticketCollectorModel.allocateSeat(
      seatId,
      journeyDate,
      passengerDetails,
    );

    res.json({
      success: true,
      message: "Seat allocated successfully",
      ...result,
    });
  } catch (err) {
    console.error("ALLOCATE CONTROLLER ERROR:", err);
    next(err);
  }
};

export const getPNRStatusForTC = async (req, res) => {
  try {
    const { pnr } = req.params;

    const data = await ticketCollectorModel.getBookingByPNRForTC(pnr);

    if (!data)
      return res.status(404).json({ message: "PNR not found" });

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch PNR" });
  }
};

