const BASE_URL = "http://localhost:5000";

/* =========================
   🔍 TRAIN SEARCH (existing)
========================= */
export async function searchTrains(query) {
  const res = await fetch(
    `${BASE_URL}/api/search?q=${encodeURIComponent(query)}`
  );
  return res.json();
}

/* =========================
   🚆 LIVE TRAIN STATUS (existing)
========================= */
export async function fetchTrainStatus(trainNo) {
  const res = await fetch(
    `${BASE_URL}/api/train/${trainNo}`
  );
  const json = await res.json();
  return json.data;
}

/* =========================
   🔽 STATION AUTOCOMPLETE (NEW)
========================= */
export async function searchStations(query) {
  const res = await fetch(
    `${BASE_URL}/api/stations?q=${encodeURIComponent(query)}`
  );
  return res.json();
}

/* =========================
   🚉 STATION → STATION (ID BASED)
========================= */
export async function fetchStationToStationTrains(fromId, toId) {
  const res = await fetch(
    `${BASE_URL}/api/station-to-station?fromId=${fromId}&toId=${toId}`
  );
  return res.json();
}
