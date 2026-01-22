import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { searchTrains } from "../../api/trains.api";

import PageLayout from "../../components/layout/PageLayout";

// eslint-disable-next-line react/prop-types
export default function SearchPage({ onSelect }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState(location.state?.query || "");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    searchTrains(query).then(setResults);
  }, [query]);

  const handleSelect = (train) => {
    if (onSelect) {
      onSelect(train.trainNo);
    } else {
      // Default behavior if no onSelect provided (e.g. from direct route access)
      // Navigate to Live Status or similar
      navigate('/trains/live');
    }
    setQuery(`${train.trainNo} – ${train.trainName}`);
    setResults([]);
  };

  return (
    <PageLayout title="Search Results">
      <div className="max-w-[980px] mx-auto my-[30px] relative px-4">
        <input
          type="text"
          placeholder="Search train by name or number"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full p-3 px-[14px] text-[15px] rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          autoFocus={!query}
        />

        {results.length > 0 && (
          <div className="absolute top-12 w-[calc(100%-32px)] bg-white rounded-lg shadow-[0_6px_18px_rgba(0,0,0,0.12)] z-20 overflow-hidden">
            {results.map((t) => (
              <div
                key={t.trainNo}
                className="p-2.5 px-[14px] cursor-pointer hover:bg-[#f3f6fa] transition-colors border-b border-gray-50 last:border-none"
                onClick={() => handleSelect(t)}
              >
                <strong>{t.trainNo}</strong> – {t.trainName}
                <div className="text-xs text-[#666]">
                  {t.from} → {t.to}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Add logic to display results nicely here if needed, or rely on the dropdown inside this wrapper */}
    </PageLayout>
  );
}
