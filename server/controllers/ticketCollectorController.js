import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import * as ticketCollectorModel from "../models/ticketCollectorModel.js";

dotenv.config();

const SECRET = process.env.JWT_SECRET;

/**
 * Mark a seat as vacant (TC verification)
 */
export const verifyVacantSeat = async (req, res, next) => {
  try {
    const { seatId, stationId, journeyDate } = req.body;
    const ticketCollectorId = 1;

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
