const express = require("express");
const cors = require("cors");
const scrapeTrainStatus = require("./scraper");
const trains = require("./train_details.json");
const db = require("./db");

const app = express();
app.use(cors());

/* =========================
   🔍 TRAIN SEARCH (JSON)
========================= */
app.get("/api/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();

  if (q.length < 2) {
    return res.json([]);
  }

  const results = trains
    .filter(
      (t) =>
        t.trainNo.includes(q) ||
        t.trainName.toLowerCase().includes(q)
    )
    .slice(0, 10);

  res.json(results);
});

/* =========================
   🚆 LIVE TRAIN STATUS
========================= */
app.get("/api/train/:trainNo", async (req, res) => {
  try {
    const { trainNo } = req.params;
    const data = await scrapeTrainStatus(trainNo);

    res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({
      success: false,
      error: "Failed to fetch train status",
    });
  }
});

/* =========================
   🔽 STATION AUTOCOMPLETE
========================= */
/**
 * /api/stations?q=han
 */
app.get("/api/stations", (req, res) => {
  const q = req.query.q || "";

  if (q.length < 2) {
    return res.json([]);
  }

  const sql = `
    SELECT station_id, station_name, station_code
    FROM stations
    WHERE station_name LIKE CONCAT('%', ?, '%')
    ORDER BY station_name
    LIMIT 10;
  `;

  db.query(sql, [q], (err, results) => {
    if (err) {
      console.error("DB error:", err);
      return res.status(500).json([]);
    }
    res.json(results);
  });
});

/* =========================
   🚉 STATION → STATION (MYSQL, ID BASED)
========================= */
/**
 * /api/station-to-station?fromId=11&toId=14
 */
app.get("/api/station-to-station", (req, res) => {
  const { fromId, toId } = req.query;

  if (!fromId || !toId) {
    return res.status(400).json({
      error: "fromId and toId are required",
    });
  }

  const sql = `
    SELECT
      t.train_number,
      t.train_name,
      s1.station_name AS source_station,
      s2.station_name AS destination_station
    FROM trains t
    JOIN stations s1 ON t.source_station_id = s1.station_id
    JOIN stations s2 ON t.destination_station_id = s2.station_id
    WHERE t.source_station_id = ?
      AND t.destination_station_id = ?;
  `;

  db.query(sql, [fromId, toId], (err, results) => {
    if (err) {
      console.error("DB error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

module.exports = app;
