import { useState } from "react";
import { fetchStationToStationTrains } from "./api";
import StationInput from "./StationInput";

export default function StationToStation() {
  const [fromStation, setFromStation] = useState(null);
  const [toStation, setToStation] = useState(null);
  const [results, setResults] = useState([]);

  const search = async () => {
    if (!fromStation || !toStation) return;

    const data = await fetchStationToStationTrains(
      fromStation.station_id,
      toStation.station_id
    );
    setResults(data);
  };

  return (
    <div>
      <h2>🚉 Station → Station Trains</h2>

      <StationInput label="From Station" onSelect={setFromStation} />
      <StationInput label="To Station" onSelect={setToStation} />

      <button onClick={search} style={{ marginTop: "10px" }}>
        Search
      </button>

      {results.map((t) => (
        <div key={t.train_number} style={{ marginTop: "10px" }}>
          <strong>{t.train_number}</strong> – {t.train_name}
          <div>
            {t.source_station} → {t.destination_station}
          </div>
        </div>
      ))}
    </div>
  );
}
