import db from "../config/db.js";

export const searchTrains = async (req, res) => {
  try {
    const { from, to, date } = req.query;

    if (!from || !to || !date) {
      return res.status(400).json({
        success: false,
        message: "from, to and date are required",
      });
    }

    const [rows] = await db.query(
      `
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
      `,
      [date, date, from, to]
    );

    res.json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    console.error("searchTrains error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to search trains",
    });
  }
};
