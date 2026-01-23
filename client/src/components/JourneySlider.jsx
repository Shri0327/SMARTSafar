import { useMemo, useState, useEffect } from "react";

// Icons
const TrainIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2c-4 0-8 .5-8 4v9.5c0 .95.38 1.81 1 2.44V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-2.06c.62-.63 1-1.49 1-2.44V6c0-3.5-3.58-4-8-4zm3.5 12h-7v-1h7v1zm0-3h-7v-1h7v1zm0-3h-7V7h7v1z" />
  </svg>
);

const ClockIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const MapPinIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

export default function JourneySlider({ stations }) {
  // Find the actual live index
  const realCurrentIndex = useMemo(() => {
    const idx = stations.findIndex((s) => s.is_current);
    return idx === -1 ? 0 : idx;
  }, [stations]);

  // State for the slider interaction
  // We initialize the slider to the *real* current station
  const [sliderValue, setSliderValue] = useState(0);

  // Calculate initial position once
  useEffect(() => {
    if (stations.length > 1) {
      setSliderValue((realCurrentIndex / (stations.length - 1)) * 100);
    }
  }, [realCurrentIndex, stations.length]);

  // Derived selected index from slider value
  const selectedIndex = Math.round((sliderValue / 100) * (stations.length - 1));
  const selectedStation = stations[selectedIndex] || stations[0];

  return (
    <div className="w-full max-w-5xl mx-auto mt-8 px-4">
      {/* --- VISUAL TRACK --- */}
      <div className="relative mb-12 select-none group">

        {/* Progress Bar Background */}
        <div className="absolute top-1/2 left-0 right-0 h-2 bg-gray-200 rounded-full -translate-y-1/2 overflow-hidden">
          {/* Active Progress Fill */}
          <div
            className="h-full bg-gradient-to-r from-blue-400 to-indigo-600 transition-all duration-150 ease-out"
            style={{ width: `${sliderValue}%` }}
          />
        </div>

        {/* Stations Dots */}
        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-4 pointer-events-none">
          {stations.map((s, i) => {
            const position = (i / (stations.length - 1)) * 100;
            const isPassed = i <= realCurrentIndex;
            const isSelected = i === selectedIndex;
            const isRealCurrent = i === realCurrentIndex;

            let colorClass = "bg-gray-300 border-gray-100"; // default future
            if (isRealCurrent) colorClass = "bg-indigo-600 border-indigo-200 animate-pulse ring-4 ring-indigo-500/20";
            else if (i < realCurrentIndex) colorClass = "bg-green-500 border-green-200";

            // Special styling for the one currently selected by slider
            const transformClass = isSelected ? "scale-150 z-20" : "scale-100 z-10";

            return (
              <div
                key={i}
                className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 shadow-sm transition-all duration-300 ${colorClass} ${transformClass}`}
                style={{ left: `${position}%` }}
              />
            );
          })}
        </div>

        {/* TRAIN HANDLE (The draggable element) */}
        <div
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none transition-all duration-75 ease-out"
          style={{ left: `${sliderValue}%` }}
        >
          <div className="relative">
            <div className="w-12 h-12 bg-white rounded-full shadow-lg border-4 border-indigo-600 flex items-center justify-center text-indigo-600 transform transition-transform group-active:scale-110">
              <TrainIcon className="w-6 h-6" />
            </div>
            {/* Label above train */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-indigo-900 text-white text-xs font-bold px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {selectedStation.station}
            </div>
          </div>
        </div>

        {/* INVISIBLE RANGE INPUT (For Accessibility & Interaction) */}
        <input
          type="range"
          min="0"
          max="100"
          step="0.1" // Smooth sliding
          value={sliderValue}
          onChange={(e) => setSliderValue(Number(e.target.value))}
          className="absolute inset-0 w-full h-12 opacity-0 cursor-pointer z-40"
          aria-label="Train Journey Timeline"
        />
      </div>

      {/* --- INFO CARD --- */}
      <div className="relative bg-white/80 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.06)] min-h-[220px] flex flex-col items-center justify-center transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">

        <div className="flex items-center gap-2 mb-2 text-indigo-500 font-semibold tracking-wide uppercase text-xs">
          <MapPinIcon className="w-4 h-4" />
          {selectedIndex === realCurrentIndex ? "Current Location" : selectedIndex < realCurrentIndex ? "Passed Station" : "Upcoming Station"}
        </div>

        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 text-center mb-1">
          {selectedStation.station}
        </h2>
        <p className="text-slate-500 font-medium mb-8">
          {selectedStation.day}, {selectedStation.date}
        </p>

        <div className="grid grid-cols-2 gap-8 w-full max-w-lg">
          {/* Arrival */}
          <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Arrival</span>
            <div className="flex items-center gap-2 text-xl font-bold text-slate-700">
              <ClockIcon className="w-5 h-5 text-blue-500 opacity-60" />
              {selectedStation.arrival || "Start"}
            </div>
          </div>

          {/* Departure */}
          <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Departure</span>
            <div className="flex items-center gap-2 text-xl font-bold text-slate-700">
              <ClockIcon className="w-5 h-5 text-orange-500 opacity-60" />
              {selectedStation.departure || "End"}
            </div>
          </div>
        </div>

        {/* Status Badge */}
        <div className={`mt-8 px-6 py-2 rounded-full font-medium text-sm flex items-center gap-2 ${selectedStation.status === 'delayed'
            ? 'bg-red-100 text-red-700 border border-red-200'
            : 'bg-green-100 text-green-700 border border-green-200'
          }`}>
          <span className={`w-2 h-2 rounded-full ${selectedStation.status === 'delayed' ? 'bg-red-500' : 'bg-green-500'} animate-pulse`} />
          {selectedStation.delay_text}
        </div>

      </div>

      <p className="text-center text-slate-400 text-sm mt-8">
        Drag the train to explore the route
      </p>

    </div>
  );
}
