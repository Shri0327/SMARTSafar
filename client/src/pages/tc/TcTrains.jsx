import { useState } from "react";
import PageLayout from "../../components/layout/PageLayout";
import api from "../../api";
import StationAutocomplete from "../../components/trains/StationAutocomplete";
import { getTrainRoutes } from "../../api/train.api";
import { useNavigate } from "react-router-dom";

export default function TcTrains() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("route"); // 'route' | 'query'

  // Route Search State
  const [fromStation, setFromStation] = useState(null);
  const [toStation, setToStation] = useState(null);
  const [date, setDate] = useState("");
  const [routeTrains, setRouteTrains] = useState([]);
  const [routeError, setRouteError] = useState("");

  // Quick Search State
  const [trainQuery, setTrainQuery] = useState("");
  const [journeyDate, setJourneyDate] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // --- ROUTE SEARCH HANDLERS ---
  const handleRouteSearch = async () => {
    if (!fromStation || !toStation || !date) {
      setRouteError("Please select stations and date");
      return;
    }
    setRouteError("");
    try {
      const res = await getTrainRoutes(fromStation.station_id, toStation.station_id, date);
      setRouteTrains(res.data.data);
    } catch (err) {
      setRouteError("Failed to fetch trains");
    }
  };

  const navigateToCoach = (trainId, jDate, tNumber) => {
    navigate(`/tc/coaches?trainQuery=${tNumber}&journeyDate=${jDate}`);
  };

  // --- QUICK SEARCH HANDLERS ---
  const handleQuickSearchInput = async (val) => {
    setTrainQuery(val);
    if (val.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      setIsLoading(true);
      const res = await api.get("/ticket-collectors/search", { params: { q: val.trim() } });
      setSuggestions(res.data.data || []);
    } catch {
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageLayout title="TC Panel – Select Train">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* TAB SWITCHER */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={() => setActiveTab("route")}
            className={`px-8 py-3 rounded-full font-bold transition-all ${activeTab === "route"
              ? "bg-white text-slate-900 shadow-lg scale-105"
              : "bg-white/10 text-slate-300 hover:bg-white/20"
              }`}
          >
            Search by Route
          </button>
          <button
            onClick={() => setActiveTab("query")}
            className={`px-8 py-3 rounded-full font-bold transition-all ${activeTab === "query"
              ? "bg-white text-slate-900 shadow-lg scale-105"
              : "bg-white/10 text-slate-300 hover:bg-white/20"
              }`}
          >
            Quick Search (ID)
          </button>
        </div>

        {/* --- VIEW 1: SEARCH BY ROUTE --- */}
        {activeTab === "route" && (
          <div className="space-y-8">
            <div className="bg-white/5 rounded-3xl p-8 border border-white/10">
              <div className="grid md:grid-cols-3 gap-6">
                <StationAutocomplete
                  label="From Station"
                  placeholder="Starting Station"
                  onSelect={setFromStation}
                />
                <StationAutocomplete
                  label="To Station"
                  placeholder="Destination Station"
                  onSelect={setToStation}
                />
                <div className="space-y-3">
                  <label className="text-sm font-medium text-brand-200 uppercase">Journey Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-800/50 text-white p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>

              {routeError && <p className="text-red-400 mt-4 text-center">{routeError}</p>}

              <button
                onClick={handleRouteSearch}
                className="mt-8 w-full py-4 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-brand-500/20"
              >
                Find Trains
              </button>
            </div>

            {/* RESULTS */}
            <div className="space-y-4">
              {routeTrains.map((t) => (
                <div
                  key={t.train_id}
                  onClick={() => navigateToCoach(t.train_id, date, t.train_number)}
                  className="bg-white rounded-2xl p-6 shadow-lg text-slate-800 cursor-pointer hover:shadow-2xl hover:scale-[1.01] transition-all group"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900">
                        {t.train_number} <span className="text-slate-400 mx-2">|</span> {t.train_name}
                      </h3>
                      <p className="text-slate-600 mt-2 flex items-center gap-2">
                        <span className="font-medium text-slate-900">{t.from_station}</span>
                        <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">{t.from_departure}</span>
                        <span className="text-slate-300">→</span>
                        <span className="font-medium text-slate-900">{t.to_station}</span>
                        <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">{t.to_arrival}</span>
                      </p>
                    </div>
                    <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-bold group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      Select →
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- VIEW 2: QUICK SEARCH --- */}
        {activeTab === "query" && (
          <div className="max-w-xl mx-auto bg-white/5 p-8 rounded-3xl space-y-6 border border-white/10">
            <div className="relative">
              <label className="block text-sm font-medium text-brand-200 uppercase mb-3">Train Number / Name</label>
              <input
                type="text"
                placeholder="e.g. 12951 or Rajdhani"
                value={trainQuery}
                onChange={(e) => handleQuickSearchInput(e.target.value)}
                className="w-full p-4 rounded-xl bg-slate-800/50 text-white border border-white/10 focus:ring-2 focus:ring-brand-500 outline-none"
              />

              {/* Autocomplete Dropdown */}
              {suggestions.length > 0 && (
                <div className="absolute z-10 w-full left-0 bg-slate-900 rounded-xl mt-2 overflow-hidden shadow-xl border border-white/10">
                  {suggestions.map((t) => (
                    <div
                      key={t.train_id}
                      onClick={() => {
                        setTrainQuery(t.trainNumber);
                        setSuggestions([]);
                      }}
                      className="px-4 py-3 cursor-pointer text-white hover:bg-slate-800 transition-colors border-b border-white/5 last:border-0"
                    >
                      <span className="font-bold text-brand-300">{t.trainNumber}</span>
                      <span className="text-slate-400 ml-2 text-sm">{t.trainName}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-brand-200 uppercase mb-3">Journey Date</label>
              <input
                type="date"
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                className="w-full p-4 rounded-xl bg-slate-800/50 text-white border border-white/10 focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <button
              onClick={() => navigateToCoach(null, journeyDate, trainQuery)}
              disabled={!trainQuery || !journeyDate}
              className={`w-full py-4 rounded-xl text-white font-bold text-lg transition-all shadow-lg
                ${!trainQuery || !journeyDate
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 cursor-pointer shadow-indigo-500/20"
                }
              `}
            >
              Access Train Panel
            </button>
          </div>
        )}

      </div>
    </PageLayout>
  );
}
