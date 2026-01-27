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

  // Robust search: Check both Name and Number
  const query = `
    SELECT train_id FROM trains 
    WHERE train_number LIKE ? 
       OR train_name LIKE ? 
    LIMIT 1
  `;

  const [rows] = await db.query(query, [param, param]);
  console.log(`🚂 resolveTrainId: term="${searchTerm}" found=${rows.length}`);

  if (!rows.length) throw new Error("Train not found");
  return rows[0].train_id;
};

/**
 * Mark seat as absent (create vacancy)
 */
export const markSeatAbsent = async (seatId, journeyDate) => {
  const query = `
    UPDATE seat_occupancy 
    SET status = 'VACANT_VERIFIED' 
    WHERE seat_id = ? AND journey_date = ?
  `;
  await db.query(query, [seatId, journeyDate]);
};

/**
 * Allocate a seat to a new passenger dynamically
 */
export const allocateSeat = async (seatId, journeyDate, passengerDetails) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Mark seat as ALLOCATED
    await connection.query(
      `UPDATE seat_occupancy 
       SET status = 'ALLOCATED' 
       WHERE seat_id = ? AND journey_date = ?`,
      [seatId, journeyDate]
    );

    // 2. Insert new temporary passenger (if needed for records)
    // For now, we update the modal UI based on status, 
    // but in a real app we would insert into a 'tc_allocations' table

    await connection.commit();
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
/**
 * Verify passenger as BOARDED
 */
export const verifyPassenger = async (tcId, seatId, journeyDate) => {
  const query = `
    UPDATE seat_occupancy 
    SET status = 'BOARDED' 
    WHERE seat_id = ? AND journey_date = ?
  `;

  await db.query(query, [seatId, journeyDate]);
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

/**
 * Get Coaches with Verification Stats
 */
export const getCoachesList = async (trainId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT 
        c.coach_id, 
        c.coach_number,
        COUNT(s.seat_id) as total_seats,
        COUNT(CASE WHEN so.status = 'BOARDED' THEN 1 END) as verified_count
     FROM coaches c
     JOIN seats s ON c.coach_id = s.coach_id
     LEFT JOIN seat_occupancy so ON s.seat_id = so.seat_id AND so.journey_date = ?
     WHERE c.train_id = ?
     GROUP BY c.coach_id
     ORDER BY c.coach_number`,
    [journeyDate, trainId]
  );
  return rows;
};

/**
 * Get Full Chart Data (PNR, Passenger, Status)
 */
export const getChartData = async (trainId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT 
        s.seat_id,
        c.coach_number,
        s.seat_number,
        p.pnr,
        ps.name as passenger_name,
        ps.age,
        ps.gender,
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
 * Get Seats for a Specific Coach
 */
/**
 * Get Seats for a Specific Coach (with Passenger Details)
 * Fixed to ensure BOOKED seats show passenger data
 */
export const getSeatsByCoach = async (coachId, journeyDate) => {
  const [rows] = await db.query(
    `SELECT 
        s.seat_id, 
        s.seat_number, 
        COALESCE(so.status, CASE WHEN p_ticket.ticket_id IS NOT NULL THEN 'BOOKED' ELSE 'AVAILABLE' END) as status,
        ps.name as passenger_name,
        ps.age,
        ps.gender,
        p_ticket.pnr
     FROM seats s
     LEFT JOIN seat_occupancy so ON s.seat_id = so.seat_id AND so.journey_date = ?
     LEFT JOIN passengers ps ON so.passenger_id = ps.passenger_id
     LEFT JOIN tickets p_ticket ON ps.ticket_id = p_ticket.ticket_id
     WHERE s.coach_id = ?
     ORDER BY s.seat_number`,
    [journeyDate, coachId]
  );
  return rows;
};

/**
 * Search Trains for TC (Autocomplete)
 */
export const searchTrains = async (query) => {
  const sql = `
    SELECT DISTINCT 
      train_id, 
      train_number, 
      train_name 
    FROM trains 
    WHERE train_number LIKE ? 
       OR train_name LIKE ? 
    LIMIT 10
  `;
  const searchPattern = `%${query}%`;
  const [rows] = await db.query(sql, [searchPattern, searchPattern]);
  return rows;
};
