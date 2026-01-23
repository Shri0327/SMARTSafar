import db from "../config/db.js";

export const searchStations = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.json([]);
    }

    const sql = `
      SELECT station_id, station_name, station_code
      FROM stations
      WHERE station_name LIKE CONCAT('%', ?, '%')
         OR station_code LIKE CONCAT('%', ?, '%')
      ORDER BY station_name
      LIMIT 10;
    `;

    const [rows] = await db.query(sql, [q, q]);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};
