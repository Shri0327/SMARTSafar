import { useState } from "react";
import { useNavigate } from "react-router-dom";

import TcLayout from "../../components/layout/TcLayout";
import StationAutocomplete from "../../components/trains/StationAutocomplete";

import { getTrainRoutes } from "../../api/train.api";
import { searchTcTrains } from "../../api/ticketCollector.api";

export default function TcTrains() {

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("route");

  /* ========= ROUTE SEARCH ========= */

  const [fromStation, setFromStation] = useState(null);
  const [toStation, setToStation] = useState(null);
  const [date, setDate] = useState("");
  const [routeTrains, setRouteTrains] = useState([]);
  const [routeError, setRouteError] = useState("");

  /* ========= QUICK SEARCH ========= */

  const [trainQuery, setTrainQuery] = useState("");
  const [journeyDate, setJourneyDate] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  /* ========= HANDLERS ========= */

  const navigateToCoach = (tNumber, jDate) => {
    navigate(`/tc/coaches?trainQuery=${tNumber}&journeyDate=${jDate}`);
  };

  const handleRouteSearch = async () => {
    if (!fromStation || !toStation || !date) {
      setRouteError("Please select stations and date");
      return;
    }

    try {
      const res = await getTrainRoutes(
        fromStation.station_id,
        toStation.station_id,
        date
      );
      setRouteTrains(res.data.data);
      setRouteError("");
    } catch {
      setRouteError("Failed to fetch trains");
    }
  };

  const handleQuickSearchInput = async (val) => {
    setTrainQuery(val);

    if (val.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      setIsLoading(true);
      const res = await searchTcTrains(val.trim());
      setSuggestions(res.data.data || []);
    } catch {
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  /* ========= UI ========= */

  return (
    <TcLayout title="Select Train">

      {/* TAB SWITCHER */}
      <div className="flex justify-center space-x-4 mb-8">
        {["route", "query"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-8 py-3 rounded-full font-bold transition-all
              ${activeTab === tab
                ? "bg-white text-slate-900 shadow-lg"
                : "bg-white/10 text-slate-300 hover:bg-white/20"
              }`}
          >
            {tab === "route" ? "Search by Route" : "Quick Search"}
          </button>
        ))}
      </div>

      {/* ===== ROUTE SEARCH ===== */}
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

              <div>
                <label className="text-sm font-medium text-brand-200 uppercase">
                  Journey Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full mt-3 bg-slate-800/50 text-white p-4 rounded-xl border border-white/10"
                />
              </div>

            </div>

            {routeError && (
              <p className="text-red-400 mt-4 text-center">
                {routeError}
              </p>
            )}

            <button
              onClick={handleRouteSearch}
              className="mt-8 w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-2xl"
            >
              Find Trains
            </button>
          </div>

          {/* RESULTS */}
          <div className="space-y-4">
            {routeTrains.map((t) => (
              <div
                key={t.train_id}
                onClick={() => navigateToCoach(t.train_number, date)}
                className="bg-white rounded-2xl p-6 shadow-lg text-slate-800 cursor-pointer hover:shadow-xl"
              >
                <h3 className="text-xl font-bold">
                  {t.train_number} | {t.train_name}
                </h3>
                <p className="mt-2 text-slate-600">
                  {t.from_station} → {t.to_station}
                </p>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ===== QUICK SEARCH ===== */}
      {activeTab === "query" && (
        <div className="max-w-xl mx-auto bg-white/5 p-8 rounded-3xl space-y-6 border border-white/10">

          <div>
            <label className="block text-sm font-medium text-brand-200 uppercase mb-2">
              Train Number / Name
            </label>
            <input
              value={trainQuery}
              onChange={(e) => handleQuickSearchInput(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-800/50 text-white border border-white/10"
            />

            {suggestions.length > 0 && (
              <div className="bg-slate-900 rounded-xl mt-2 overflow-hidden">
                {suggestions.map((t) => (
                  <div
                    key={t.train_id}
                    onClick={() => {
                      setTrainQuery(t.trainNumber);
                      setSuggestions([]);
                    }}
                    className="px-4 py-3 hover:bg-slate-800 cursor-pointer"
                  >
                    {t.trainNumber} - {t.trainName}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-brand-200 uppercase mb-2">
              Journey Date
            </label>
            <input
              type="date"
              value={journeyDate}
              onChange={(e) => setJourneyDate(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-800/50 text-white border border-white/10"
            />
          </div>

          <button
            onClick={() => navigateToCoach(trainQuery, journeyDate)}
            disabled={!trainQuery || !journeyDate}
            className={`w-full py-4 rounded-xl font-bold
              ${!trainQuery || !journeyDate
                ? "bg-slate-800 text-slate-500"
                : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
              }`}
          >
            Access Train Panel
          </button>

        </div>
      )}

    </TcLayout>
  );
}
