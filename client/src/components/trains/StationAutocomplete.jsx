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
      <label className="text-sm font-medium text-brand-200 uppercase">
        {label}
      </label>

      <input
        value={query}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full bg-slate-800/50 text-white p-4 rounded-xl border border-white/10"
      />

      {open && results.length > 0 && (
        <div className="fixed left-1/2 top-[320px] -translate-x-1/2
             w-[calc(100%-4rem)] bg-white rounded-xl shadow-2xl
             z-[99999] max-h-60 overflow-y-auto border border-gray-100">
          {results.map((s) => (
  <div
    key={s.station_id}
    onClick={() => handleSelect(s)}
    className="px-4 py-3 cursor-pointer hover:bg-brand-50
               text-slate-800"
  >
    <div className="font-semibold text-slate-900">
      {s.station_name}
    </div>
    <div className="text-xs text-slate-500">
      {s.station_code}
    </div>
  </div>
))}

        </div>
      )}
    </div>
  );
}
