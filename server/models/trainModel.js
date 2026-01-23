import db from "../config/db.js";

class TrainModel {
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

  //Add more train related database queries here as needed

}

export default TrainModel;
