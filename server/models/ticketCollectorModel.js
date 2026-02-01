import db from "../config/db.js";
import TrainModel from "./trainModel.js";

const trainModel = new TrainModel();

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
 * Check if TC is assigned to this train
 */
export const checkTcAssignment = async (tcId, trainId, journeyDate) => {
  const [rows] = await db.query(
    "SELECT * FROM tc_assignments WHERE tc_id = ? AND train_id = ? AND journey_date = ?",
    [tcId, trainId, journeyDate]
  );
  return rows.length > 0;
};

/**
 * Resolve Train ID from number or name
 */
export const resolveTrainId = async ({ trainNumber, trainName }) => {
  const searchTerm = trainNumber || trainName;
  const param = `%${searchTerm}%`;

  const [rows] = await db.query(
    `SELECT train_id FROM trains 
     WHERE train_number LIKE ? OR train_name LIKE ? LIMIT 1`,
    [param, param]
  );

  if (!rows.length) throw new Error("Train not found");
  return rows[0].train_id;
};

export const getTrainNameById = async (trainId) => {
  const [rows] = await db.query(
    `SELECT train_number, train_name 
     FROM trains 
     WHERE train_id = ?`,
    [trainId]
  );

  if (!rows.length) throw new Error("Train not found");
  return rows[0];
};


/**
 * Mark seat as absent (create vacancy)
 */
export const markSeatAbsent = async (seatId, journeyDate) => {
  const [result] = await db.query(
    `UPDATE seat_occupancy 
     SET status = 'VACANT_VERIFIED' 
     WHERE seat_id = ? AND journey_date = ?`,
    [seatId, journeyDate]
  );

  if (result.affectedRows === 0) {
    await db.query(
      `INSERT INTO seat_occupancy (seat_id, journey_date, status, from_station_id, to_station_id)
       SELECT s.seat_id, ?, 'VACANT_VERIFIED', MIN(tr.station_id), MAX(tr.station_id)
       FROM seats s
       JOIN coaches c ON s.coach_id = c.coach_id
       JOIN train_routes tr ON tr.train_id = c.train_id
       WHERE s.seat_id = ?
       GROUP BY s.seat_id`,
      [journeyDate, seatId]
    );
  }
};

/**
 * Allocate a seat dynamically (TC Booking)
 */
export const allocateSeat = async (seatId, journeyDate, passengerDetails) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    if (!passengerDetails || !passengerDetails.name) {
      throw new Error("Passenger details missing");
    }

    const { name, age, gender, penalty } = passengerDetails;
    const penaltyAmount = Number(penalty || 0);

    const [occupancyRows] = await connection.query(
      `SELECT so.from_station_id, so.to_station_id, c.class_code, c.train_id
       FROM seat_occupancy so
       JOIN seats s ON s.seat_id = so.seat_id
       JOIN coaches c ON c.coach_id = s.coach_id
       WHERE so.seat_id = ? AND so.journey_date = ?`,
      [seatId, journeyDate]
    );

    let from_station_id, to_station_id, class_code, train_id;

    if (occupancyRows.length === 0) {
      const [seatInfo] = await connection.query(
        `SELECT c.class_code, c.train_id
         FROM seats s
         JOIN coaches c ON c.coach_id = s.coach_id
         WHERE s.seat_id = ?`,
        [seatId]
      );

      if (!seatInfo.length) throw new Error("Seat not found");

      class_code = seatInfo[0].class_code;
      train_id = seatInfo[0].train_id;

      const [routeRows] = await connection.query(
        `SELECT MIN(station_id) as from_station_id,
                MAX(station_id) as to_station_id
         FROM train_routes
         WHERE train_id = ?`,
        [train_id]
      );

      from_station_id = routeRows[0].from_station_id;
      to_station_id = routeRows[0].to_station_id;

      await connection.query(
        `INSERT INTO seat_occupancy 
           (seat_id, journey_date, status, from_station_id, to_station_id)
         VALUES (?, ?, 'BOARDED', ?, ?)`,
        [seatId, journeyDate, from_station_id, to_station_id]
      );

    } else {
      ({ from_station_id, to_station_id, class_code, train_id } = occupancyRows[0]);
    }

    let baseFare = 0;
    try {
      const fareData = await trainModel.calculateFare(
        train_id,
        from_station_id,
        to_station_id,
        class_code
      );
      if (fareData) baseFare = Number(fareData.total_fare || 0);
    } catch { }

    const totalAmount = baseFare + penaltyAmount;

    const tcUserId = 1;
    const pnr = "TC" + Date.now().toString().slice(-9) + Math.floor(Math.random() * 100);

    const [ticketRes] = await connection.query(
      `INSERT INTO tickets (pnr, user_id, train_id, journey_date, status, booking_time)
       VALUES (?, ?, ?, ?, 'BOOKED', NOW())`,
      [pnr, tcUserId, train_id, journeyDate]
    );

    const ticketId = ticketRes.insertId;

    if (totalAmount > 0) {
      await connection.query(
        `INSERT INTO payments (ticket_id, amount, status, transaction_ref, paid_at)
         VALUES (?, ?, 'SUCCESS', 'CASH_COLLECTED_TC', NOW())`,
        [ticketId, totalAmount]
      );
    }

    const [passRes] = await connection.query(
      `INSERT INTO passengers (ticket_id, name, age, gender)
       VALUES (?, ?, ?, ?)`,
      [ticketId, name, age || null, gender || 'M']
    );

    const passengerId = passRes.insertId;

    // 🔥 CRITICAL FIX: Make seat behave like normal booking
    await connection.query(
      `UPDATE seat_occupancy 
       SET status = 'BOARDED',
           passenger_id = ?,
           from_station_id = ?,
           to_station_id = ?
       WHERE seat_id = ? AND journey_date = ?`,
      [passengerId, from_station_id, to_station_id, seatId, journeyDate]
    );

    await connection.query(
      `INSERT INTO seat_assignments (passenger_id, seat_id) VALUES (?, ?)`,
      [passengerId, seatId]
    );

    await connection.commit();
    return { pnr, ticketId, totalAmount };

  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

/**
 * Verify passenger as BOARDED
 */
export const verifyPassenger = async (tcId, seatId, journeyDate) => {
  await db.query(
    `UPDATE seat_occupancy SET status = 'BOARDED' 
     WHERE seat_id = ? AND journey_date = ?`,
    [seatId, journeyDate]
  );
};

/**
 * Get ALL seats of a train
 */
export const getAllSeatsOfTrain = async (trainId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT s.seat_id, c.coach_number, s.seat_number,
            COALESCE(so.status, 'AVAILABLE') AS status
     FROM seats s
     JOIN coaches c ON s.coach_id = c.coach_id
     LEFT JOIN seat_occupancy so
       ON so.seat_id = s.seat_id AND so.journey_date = ?
     WHERE c.train_id = ?
     ORDER BY c.coach_number, s.seat_number`,
    [journeyDate, trainId]
  );
  return rows;
};

/**
 * Seats needing verification
 */
export const getSeatsToVerify = async (trainId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT so.seat_id, c.coach_number, s.seat_number, so.status
     FROM seat_occupancy so
     JOIN seats s ON so.seat_id = s.seat_id
     JOIN coaches c ON s.coach_id = c.coach_id
     WHERE c.train_id = ? AND so.journey_date = ? AND so.status = 'NOT_BOARDED'`,
    [trainId, journeyDate]
  );
  return rows;
};

/**
 * Coaches list
 */
export const getCoachesList = async (trainId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT c.coach_id, c.coach_number,
            COUNT(s.seat_id) as total_seats,
            COUNT(CASE WHEN so.status = 'BOARDED' THEN 1 END) as verified_count
     FROM coaches c
     JOIN seats s ON c.coach_id = s.coach_id
     LEFT JOIN seat_occupancy so
       ON s.seat_id = so.seat_id AND so.journey_date = ?
     WHERE c.train_id = ?
     GROUP BY c.coach_id
     ORDER BY c.coach_number`,
    [journeyDate, trainId]
  );
  return rows;
};

/**
 * Full chart
 */
export const getChartData = async (trainId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT s.seat_id, c.coach_number, s.seat_number,
            p.pnr, ps.name as passenger_name, ps.age, ps.gender,
            COALESCE(so.status, 'AVAILABLE') as status,
            t.booking_time
     FROM seats s
     JOIN coaches c ON s.coach_id = c.coach_id
     LEFT JOIN seat_occupancy so ON s.seat_id = so.seat_id AND so.journey_date = ?
     LEFT JOIN passengers ps ON so.passenger_id = ps.passenger_id
     LEFT JOIN tickets t ON ps.ticket_id = t.ticket_id
     LEFT JOIN tickets p ON ps.ticket_id = p.ticket_id 
     WHERE c.train_id = ?
     ORDER BY c.coach_number, s.seat_number`,
    [journeyDate, trainId]
  );
  return rows;
};

/**
 * Seats by coach
 */
export const getSeatsByCoach = async (coachId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT 
        s.seat_id, 
        s.seat_number,
        s.seat_type,
        COALESCE(
          MAX(CASE 
            WHEN so.status IN ('BOOKED', 'BOARDED', 'REBOOKED', 'NOT_BOARDED', 'ALLOCATED') THEN so.status
            WHEN so.status = 'MISSED_REPORTED' THEN 'MISSED_REPORTED'
            WHEN so.status = 'VACANT_VERIFIED' THEN 'VACANT_VERIFIED'
            ELSE NULL
          END),
          'AVAILABLE'
        ) as status,
        MAX(ps.name) as passenger_name,
        MAX(ps.age) as age,
        MAX(ps.gender) as gender,
        MAX(t.pnr) as pnr
     FROM seats s
     LEFT JOIN seat_occupancy so 
       ON s.seat_id = so.seat_id 
      AND DATE(so.journey_date) = DATE(?)
     LEFT JOIN passengers ps 
       ON so.passenger_id = ps.passenger_id
     LEFT JOIN tickets t 
       ON ps.ticket_id = t.ticket_id
     WHERE s.coach_id = ?
     GROUP BY s.seat_id, s.seat_number, s.seat_type
     ORDER BY s.seat_number`,
    [journeyDate, coachId]
  );

  return rows;
};


/**
 * Search trains (Restricted to allocated)
 */
export const searchAllocatedTrains = async (tcId, query) => {
  const searchPattern = `%${query}%`;
  const [rows] = await db.query(
    `SELECT DISTINCT t.train_id, t.train_number, t.train_name
     FROM trains t
     JOIN tc_assignments ta ON t.train_id = ta.train_id
     WHERE ta.tc_id = ?
     AND (t.train_number LIKE ? OR t.train_name LIKE ?)
     LIMIT 10`,
    [tcId, searchPattern, searchPattern]
  );
  return rows;
};

/**
 * Get all assigned trains for a TC
 */
export const getAssignedTrains = async (tcId) => {
  const [rows] = await db.query(
    `SELECT t.train_id, t.train_number, t.train_name,
            ta.journey_date
     FROM tc_assignments ta
     JOIN trains t ON ta.train_id = t.train_id
     WHERE ta.tc_id = ?
     ORDER BY ta.journey_date ASC`,
    [tcId]
  );
  return rows;
};

/**
 * Search trains (Global - Admin/Public only)
 */
export const searchTrains = async (query) => {
  const searchPattern = `%${query}%`;
  const [rows] = await db.query(
    `SELECT DISTINCT train_id, train_number, train_name
     FROM trains
     WHERE train_number LIKE ? OR train_name LIKE ?
     LIMIT 10`,
    [searchPattern, searchPattern]
  );
  return rows;
};

export const getBookingByPNRForTC = async (pnr) => {
  const [tickets] = await db.query(
    `
    SELECT
      t.ticket_id,
      t.pnr,
      t.user_id,
      t.train_id,
      tr.train_number,
      tr.train_name,
      t.journey_date,
      t.status,
      t.booking_time
    FROM tickets t
    JOIN trains tr ON tr.train_id = t.train_id
    WHERE t.pnr = ?
    LIMIT 1
    `,
    [pnr]
  );

  if (tickets.length === 0) return null;

  const ticket = tickets[0];

  const [passengers] = await db.query(
    `
    SELECT
      ps.passenger_id,
      ps.name,
      ps.age,
      ps.gender,
      s.seat_number,
      c.coach_number,
      c.class_code,
      sf.station_name AS from_station,
      st.station_name AS to_station,
      so.status AS seat_status
    FROM passengers ps
    LEFT JOIN seat_assignments sa ON sa.passenger_id = ps.passenger_id
    LEFT JOIN seats s ON s.seat_id = sa.seat_id
    LEFT JOIN coaches c ON c.coach_id = s.coach_id
    LEFT JOIN seat_occupancy so ON so.passenger_id = ps.passenger_id
    LEFT JOIN stations sf ON sf.station_id = so.from_station_id
    LEFT JOIN stations st ON st.station_id = so.to_station_id
    WHERE ps.ticket_id = ?
    ORDER BY ps.passenger_id
    `,
    [ticket.ticket_id]
  );

  return { ticket, passengers };
};

