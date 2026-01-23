import { useState } from "react";
import { fetchTrainStatus } from "./api";
import TrainTimeline from "./TrainTimeline";
import SearchBar from "./SearchBar";
import StationToStation from "./StationToStation";

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState("live"); // "live" | "station"

  async function handleSelect(trainNo) {
    setLoading(true);
    setData(null);
    const res = await fetchTrainStatus(trainNo);
    setData(res);
    setLoading(false);
  }

  return (
    <>
      {/* 🔀 PAGE SWITCH */}
      <div style={{ textAlign: "center", marginBottom: "15px" }}>
        <button
          onClick={() => {
            setPage("live");
            setData(null);
          }}
        >
          🚆 Live Train Status
        </button>

        <button
          onClick={() => {
            setPage("station");
            setData(null);
          }}
          style={{ marginLeft: "10px" }}
        >
          🚉 Station → Station
        </button>
      </div>

      {/* ================= LIVE STATUS ================= */}
      {page === "live" && (
        <>
          <SearchBar onSelect={handleSelect} />
          {loading && (
            <p style={{ textAlign: "center" }}>Loading…</p>
          )}
          {data && <TrainTimeline data={data} />}
        </>
      )}

      {/* ================= STATION → STATION ================= */}
      {page === "station" && <StationToStation />}
    </>
  );
}
