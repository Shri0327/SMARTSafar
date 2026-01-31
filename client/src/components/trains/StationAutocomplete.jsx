import { useState, useEffect, useRef } from "react";
import { fetchStations } from "../../api/train.api";

export default function StationAutocomplete({ label, onSelect, placeholder }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleChange = async (e) => {
    const val = e.target.value;
    setQuery(val);
    onSelect(null);

    if (val.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    const data = await fetchStations(val);
    setResults(data);
    setOpen(true);
  };

  const handleSelect = (station) => {
    setQuery(station.station_name);
    setResults([]);
    setOpen(false);
    onSelect(station);
  };

  return (
    <div className="relative space-y-3" ref={ref}>
      <label className="text-sm font-bold text-brand-200 uppercase tracking-wider block">
        {label}
      </label>

      <input
        value={query}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full bg-slate-900/50 text-white font-bold p-4 rounded-xl border border-white/10 focus:border-brand-500/50 focus:ring-2 focus:ring-brand-500/20 outline-none transition-all placeholder-slate-500 h-[60px]"
      />

      {open && results.length > 0 && (
        <div className="absolute top-full mt-2 left-0 w-full bg-slate-900/90 backdrop-blur-xl rounded-xl shadow-2xl z-[50] max-h-60 overflow-y-auto border border-white/10 custom-scrollbar">
          {results.map((s) => (
            <div
              key={s.station_id}
              onClick={() => handleSelect(s)}
              className="px-4 py-3 cursor-pointer hover:bg-white/10 transition-colors border-b border-white/5 last:border-0"
            >
              <div className="font-bold text-white">
                {s.station_name}
              </div>
              <div className="text-xs text-slate-400 font-mono">
                {s.station_code}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
