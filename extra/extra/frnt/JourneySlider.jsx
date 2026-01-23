import { useMemo, useState } from "react";
import "./JourneySlider.css";

export default function JourneySlider({ stations }) {
  const [value, setValue] = useState(0);

  const currentIndex = Math.round(
    (value / 100) * (stations.length - 1)
  );

  const currentStation = stations[currentIndex];

  return (
    <div className="journey-wrapper">
      <h2 className="journey-title">🚆 Live Journey Progress</h2>

      {/* TRACK */}
      <div className="track-container">
        <div className="track" />

        {/* STATIONS */}
        {stations.map((s, i) => {
          const left = (i / (stations.length - 1)) * 100;
          return (
            <div
              key={i}
              className={`station-dot ${s.status}`}
              style={{ left: `${left}%` }}
            />
          );
        })}

        {/* TRAIN */}
        <div
          className="train"
          style={{ left: `${value}%` }}
        >
          🚆
        </div>
      </div>

      {/* SLIDER */}
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="slider"
      />

      {/* CURRENT STATION CARD */}
      <div className="station-card">
        <h3>{currentStation.station}</h3>
        <p>{currentStation.day}, {currentStation.date}</p>
        <p>
          Arr: {currentStation.arrival ?? "--"} | Dep: {currentStation.departure ?? "--"}
        </p>
        <span className={`badge ${currentStation.status}`}>
          {currentStation.delay_text}
        </span>
      </div>
    </div>
  );
}
