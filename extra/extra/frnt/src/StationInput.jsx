import { useState } from "react";
import { searchStations } from "./api";

export default function StationInput({ label, onSelect }) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);

  const handleChange = async (e) => {
    const value = e.target.value;
    setQuery(value);

    if (value.length < 2) {
      setOptions([]);
      return;
    }

    const results = await searchStations(value);
    setOptions(results);
  };

  const handleSelect = (station) => {
    setQuery(station.station_name);
    setOptions([]);
    onSelect(station);
  };

  return (
    <div style={{ position: "relative", width: "300px" }}>
      <input
        placeholder={label}
        value={query}
        onChange={handleChange}
      />

      {options.length > 0 && (
        <div
          style={{
            position: "absolute",
            background: "#fff",
            border: "1px solid #ccc",
            width: "100%",
            zIndex: 10,
          }}
        >
          {options.map((s) => (
            <div
              key={s.station_id}
              style={{ padding: "6px", cursor: "pointer" }}
              onClick={() => handleSelect(s)}
            >
              {s.station_name} ({s.station_code})
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
