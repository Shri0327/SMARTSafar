import db from "../config/db.js";

class StationModel {
  async searchStations(query) {
    const sql = `
      SELECT station_id, station_name, station_code
      FROM stations
      WHERE station_name LIKE CONCAT('%', ?, '%')
         OR station_code LIKE CONCAT('%', ?, '%')
      ORDER BY station_name
      LIMIT 10;
    `;

    const [rows] = await db.query(sql, [query, query]);
    return rows;
  }
}

export default StationModel;
