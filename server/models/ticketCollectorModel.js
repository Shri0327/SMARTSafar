import db from "../config/db.js";

/**
 * Find Ticket Collector by employee code
 */
export const findTicketCollectorByCode = async (employeeCode) => {
  const [rows] = await db.query(
    "SELECT * FROM tc WHERE employee_code = ?",
    [employeeCode]
  );
  return rows[0];
};

/**
 * Mark seat as vacant after verification
 */
export const markSeatVacant = async (
  ticketCollectorId,
  seatId,
  stationId,
  journeyDate
) => {
  // Log TC verification
  await db.query(
    `INSERT INTO tc_seat_vacancy
     (tc_id, seat_id, station_id, journey_date)
     VALUES (?, ?, ?, ?)`,
    [ticketCollectorId, seatId, stationId, journeyDate]
  );

  // Update seat occupancy
  await db.query(
    `UPDATE seat_occupancy
     SET status = 'VACANT_VERIFIED'
     WHERE seat_id = ?
       AND journey_date = ?
       AND status IN ('NOT_BOARDED', 'TEMP_LOCKED')`,
    [seatId, journeyDate]
  );
};

/**
 * Get ALL seats of a train for TC inspection
 */
export const getAllSeatsOfTrain = async (trainId, journeyDate) => {
  const [rows] = await db.query(
    `
    SELECT
        s.seat_id,
        c.coach_number,
        s.seat_number,
        COALESCE(so.status, 'AVAILABLE') AS status
    FROM seats s
    JOIN coaches c ON s.coach_id = c.coach_id
    LEFT JOIN seat_occupancy so
      ON so.seat_id = s.seat_id
     AND so.journey_date = ?
    WHERE c.train_id = ?
    ORDER BY c.coach_number, s.seat_number
    `,
    [journeyDate, trainId]
  );

  return rows;
};

/**
 * Get all seats needing verification
 */
export const getSeatsToVerify = async (trainId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT
        so.seat_id,
        c.coach_number,
        s.seat_number,
        so.status
     FROM seat_occupancy so
     JOIN seats s ON so.seat_id = s.seat_id
     JOIN coaches c ON s.coach_id = c.coach_id
     WHERE c.train_id = ?
       AND so.journey_date = ?
       AND so.status = 'NOT_BOARDED'`,
    [trainId, journeyDate]
  );

  return rows;
};
