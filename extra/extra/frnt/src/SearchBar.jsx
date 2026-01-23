import { useEffect, useState } from "react";
import { searchTrains } from "./api";
import "./SearchBar.css";

export default function SearchBar({ onSelect }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    searchTrains(query).then(setResults);
  }, [query]);

  return (
    <div className="search-wrapper">
      <input
        type="text"
        placeholder="Search train by name or number"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {results.length > 0 && (
        <div className="dropdown">
          {results.map((t) => (
            <div
              key={t.trainNo}
              className="dropdown-item"
              onClick={() => {
                onSelect(t.trainNo);
                setQuery(`${t.trainNo} – ${t.trainName}`);
                setResults([]);
              }}
            >
              <strong>{t.trainNo}</strong> – {t.trainName}
              <div className="route">
                {t.from} → {t.to}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
