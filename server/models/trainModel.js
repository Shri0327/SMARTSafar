import db from "../config/db.js";

class TrainModel {
  async getTrainDetailsByNumber(trainNumber) {
    const [rows] = await db.query(
      "SELECT train_id, train_number, train_name FROM trains WHERE train_number = ?",
      [trainNumber]
    );
    return rows[0] || null;
  }

  /* Station A → Station B */
  async getTrainsBetweenStations(fromId, toId, journeyDate) {
    const sql = `
      SELECT DISTINCT
        t.train_id,
        t.train_number,
        t.train_name,
        s_from.station_name AS from_station,
        sch_from.departure_time AS from_departure,
        s_to.station_name AS to_station,
        sch_to.arrival_time AS to_arrival
      FROM train_routes r_from
      JOIN train_routes r_to
        ON r_from.train_id = r_to.train_id
       AND r_from.sequence_number < r_to.sequence_number
      JOIN trains t ON t.train_id = r_from.train_id
      JOIN stations s_from ON s_from.station_id = r_from.station_id
      JOIN stations s_to   ON s_to.station_id   = r_to.station_id
      JOIN train_schedule sch_from
        ON sch_from.train_id = r_from.train_id
       AND sch_from.station_id = r_from.station_id
       AND sch_from.journey_date = ?
      JOIN train_schedule sch_to
        ON sch_to.train_id = r_to.train_id
       AND sch_to.station_id = r_to.station_id
       AND sch_to.journey_date = ?
      WHERE r_from.station_id = ?
        AND r_to.station_id   = ?
      ORDER BY sch_from.departure_time;
    `;

    const [rows] = await db.query(sql, [
      journeyDate,
      journeyDate,
      Number(fromId),
      Number(toId),
    ]);

    return rows;
  }

  /* Full train route */
  async getTrainRoute(trainId, journeyDate) {
    const sql = `
      SELECT
        s.station_name,
        s.station_code,
        tr.sequence_number,
        sch.arrival_time,
        sch.departure_time,
        tr.distance_from_start
      FROM train_routes tr
      JOIN stations s ON s.station_id = tr.station_id
      LEFT JOIN train_schedule sch
        ON sch.train_id = tr.train_id
       AND sch.station_id = tr.station_id
       AND sch.journey_date = ?
      WHERE tr.train_id = ?
      ORDER BY tr.sequence_number;
    `;

    const [rows] = await db.query(sql, [
      journeyDate,
      Number(trainId),
    ]);

    return rows;
  }

  async searchTrains(from, to, journeyDate) {
    const sql = `
      SELECT DISTINCT
        t.train_id,
        t.train_number,
        t.train_name,
        s_from.station_name AS from_station,
        s_to.station_name   AS to_station,
        ts_from.departure_time,
        ts_to.arrival_time
      FROM stations s_from
      JOIN train_routes r_from
        ON r_from.station_id = s_from.station_id
      JOIN train_routes r_to
        ON r_to.train_id = r_from.train_id
      JOIN stations s_to
        ON s_to.station_id = r_to.station_id
      JOIN trains t
        ON t.train_id = r_from.train_id
      JOIN train_schedule ts_from
        ON ts_from.train_id = t.train_id
       AND ts_from.station_id = s_from.station_id
       AND ts_from.journey_date = ?
      JOIN train_schedule ts_to
        ON ts_to.train_id = t.train_id
       AND ts_to.station_id = s_to.station_id
       AND ts_to.journey_date = ?
      WHERE s_from.station_name = ?
        AND s_to.station_name = ?
        AND r_from.sequence_number < r_to.sequence_number
      ORDER BY t.train_number;
    `;

    const [rows] = await db.query(sql, [
      journeyDate,
      journeyDate,
      from,
      to,
    ]);

    return rows;
  }

  /* Available classes for a train (based on coaches) */
  async getTrainClasses(trainId) {
    const sql = `
      SELECT DISTINCT class_code
      FROM coaches
      WHERE train_id = ?
      ORDER BY class_code;
    `;

    const [rows] = await db.query(sql, [Number(trainId)]);
    return rows.map((r) => r.class_code);
  }

  /* Available seats for a train + date + segment + class */
  async getAvailableSeats({ trainId, journeyDate, fromStationId, toStationId, classCode }) {
    // 1. Get Sequence Numbers for prompt accuracy (IDs != Order)
    const [routeInfo] = await db.query(
      `SELECT station_id, sequence_number FROM train_routes 
       WHERE train_id = ? AND station_id IN (?, ?)`,
      [Number(trainId), Number(fromStationId), Number(toStationId)]
    );

    const fromSeq = routeInfo.find(r => r.station_id == fromStationId)?.sequence_number;
    const toSeq = routeInfo.find(r => r.station_id == toStationId)?.sequence_number;

    if (fromSeq === undefined || toSeq === undefined) {
      return []; // Invalid route
    }

    const sql = `
      SELECT
        s.seat_id,
        c.coach_number,
        c.class_code,
        s.seat_number,
        CASE
          WHEN so.seat_id IS NOT NULL THEN 'BOOKED'
          ELSE 'AVAILABLE'
        END AS status
      FROM seats s
      JOIN coaches c ON c.coach_id = s.coach_id
      LEFT JOIN seat_occupancy so ON so.seat_id = s.seat_id
          AND so.journey_date = ?
          AND so.status IN ('BOOKED','BOARDED','REBOOKED','MISSED_REPORTED')
          -- JOIN inside for Sequence Logic (correlated subquery or pre-join)
          -- Simple Left Join with Sequence check logic:
          AND EXISTS (
             SELECT 1 FROM train_routes tr_so_from 
             JOIN train_routes tr_so_to ON tr_so_to.train_id = tr_so_from.train_id
             WHERE tr_so_from.train_id = c.train_id 
             AND tr_so_from.station_id = so.from_station_id
             AND tr_so_to.station_id = so.to_station_id
             AND NOT (
               tr_so_to.sequence_number <= ? 
               OR tr_so_from.sequence_number >= ?
             )
          )
      WHERE c.train_id = ?
        AND c.class_code = ?
      GROUP BY s.seat_id
      ORDER BY c.coach_number, CAST(s.seat_number AS UNSIGNED);
    `;

    const [rows] = await db.query(sql, [
      journeyDate,
      fromSeq,
      toSeq,
      Number(trainId),
      classCode
    ]);

    return rows;
  }

  // Fare calculation: (distance_to - distance_from) * price_per_km * passengerCount
  async calculateFare(trainId, fromStationId, toStationId, classCode, passengerCount = 1) {
    const sql = `
    SELECT
      t.train_id,
      ? AS from_station_id,
      ? AS to_station_id,
      ? AS class_code,
      GREATEST(rt.distance_from_start - rf.distance_from_start, 0) AS distance_km,
      fr.price_per_km,
      ROUND(GREATEST(rt.distance_from_start - rf.distance_from_start, 0) * fr.price_per_km, 2) AS fare_per_passenger,
      ROUND(GREATEST(rt.distance_from_start - rf.distance_from_start, 0) * fr.price_per_km * ?, 2) AS total_fare
    FROM trains t
    JOIN train_routes rf ON rf.train_id = t.train_id AND rf.station_id = ?
    JOIN train_routes rt ON rt.train_id = t.train_id AND rt.station_id = ?
    JOIN fare_rules fr ON fr.train_id = t.train_id AND fr.class_code = ?
    WHERE t.train_id = ?
      AND rf.sequence_number < rt.sequence_number
    LIMIT 1;
  `;

    const [rows] = await db.query(sql, [
      Number(fromStationId),
      Number(toStationId),
      classCode,
      Number(passengerCount),
      Number(fromStationId),
      Number(toStationId),
      classCode,
      Number(trainId),
    ]);

    return rows[0] || null;
  }

  //Add more train related database queries here as needed


}

export default TrainModel;
