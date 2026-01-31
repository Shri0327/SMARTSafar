import { useState } from "react";
import PageLayout from "../../components/layout/PageLayout";
import StationAutocomplete from "../../components/trains/StationAutocomplete";
import { getTrainRoutes } from "../../api/train.api";
import { useNavigate } from "react-router-dom";

export default function SearchTrains() {
  const [fromStation, setFromStation] = useState(null);
  const [toStation, setToStation] = useState(null);
  const [date, setDate] = useState("");
  const [trains, setTrains] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!fromStation || !toStation || !date) {
      setError("Please select stations and date");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await getTrainRoutes(
        fromStation.station_id,
        toStation.station_id,
        date,
      );
      setTrains(res.data.data);
    } catch (err) {
      setError("Failed to fetch trains. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleTrainClick = (train) => {
    navigate(
      `/booking/seats?trainId=${train.train_id}` +
      `&journeyDate=${date}` +
      `&fromStationId=${fromStation.station_id}` +
      `&toStationId=${toStation.station_id}`,
    );
  };

  return (
    <PageLayout title="Search Trains">
      <div className="relative min-h-screen pb-20">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-600/20 rounded-full blur-[120px] animate-pulse-slow" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
        </div>

        <div className="max-w-6xl mx-auto space-y-12 relative z-10 px-4">

          {/* Search Card */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden group">
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />

            <div className="relative z-10">
              <h1 className="text-3xl md:text-5xl font-display font-bold text-white mb-2 text-center">Find Your Train</h1>
              <p className="text-slate-400 text-center mb-10 text-lg">Enter details to discover available trains for your journey.</p>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="relative group/input">
                  <StationAutocomplete
                    label="From Station"
                    placeholder="e.g. New Delhi"
                    onSelect={setFromStation}
                  />
                </div>

                <div className="relative group/input">
                  <StationAutocomplete
                    label="To Station"
                    placeholder="e.g. Mumbai"
                    onSelect={setToStation}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-brand-200 uppercase tracking-wider block">Travel Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-900/50 text-white font-bold p-4 rounded-xl border border-white/10 focus:border-brand-500/50 focus:ring-2 focus:ring-brand-500/20 outline-none transition-all placeholder-slate-500 h-[60px]" // Fixed height to match autocomplete approx
                  />
                </div>
              </div>

              {error && <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-center font-bold animate-shake">{error}</div>}

              <div className="mt-10 flex justify-center">
                <button
                  onClick={handleSearch}
                  disabled={loading}
                  className="w-full md:w-auto px-12 py-4 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-brand-500/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                      Search Trains
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Results Grid */}
          <div className="space-y-6">
            {trains.length > 0 && <h2 className="text-2xl font-bold text-white px-2">Sales Results ({trains.length})</h2>}

            {trains.map((t) => (
              <div
                key={t.train_id}
                onClick={() => handleTrainClick(t)}
                className="group relative bg-slate-800/40 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/5 shadow-lg
                           cursor-pointer hover:bg-slate-800/60 hover:border-brand-500/30 hover:scale-[1.01] hover:shadow-2xl
                           transition-all duration-300 overflow-hidden"
              >
                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shimmer" />

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                  {/* Left: Train Info */}
                  <div className="flex-1 text-center md:text-left">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
                      <div className="inline-block px-3 py-1 rounded bg-brand-500/20 border border-brand-500/30 text-brand-300 font-mono font-bold text-sm mx-auto md:mx-0">
                        {t.train_number}
                      </div>
                      <h3 className="text-xl md:text-2xl font-display font-bold text-white group-hover:text-brand-200 transition-colors">
                        {t.train_name}
                      </h3>
                    </div>
                    <div className="flex items-center justify-center md:justify-start gap-3 mt-4 md:mt-0 text-slate-400 text-sm font-medium">
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Runs Daily</span>
                      <span>•</span>
                      <span>Superfast</span>
                    </div>
                  </div>

                  {/* Middle: Route Info */}
                  <div className="flex items-center gap-8 w-full md:w-auto justify-center">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">{t.from_departure}</div>
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.from_station}</div>
                    </div>

                    <div className="flex flex-col items-center w-32">
                      <div className="text-xs text-slate-400 font-mono mb-1">{/* Duration calc if avail */} -- h -- m</div>
                      <div className="w-full h-0.5 bg-slate-600 relative overflow-hidden rounded-full">
                        <div className="absolute inset-0 bg-gradient-to-r from-brand-500 to-purple-500 opacity-50" />
                      </div>
                      <div className="mt-1 text-xs text-slate-500">Non-Stop</div>
                    </div>

                    <div className="text-left">
                      <div className="text-2xl font-bold text-white">{t.to_arrival}</div>
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.to_station}</div>
                    </div>
                  </div>

                  {/* Right: Action */}
                  <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                    <button className="w-full md:w-auto px-6 py-3 rounded-xl bg-white text-slate-900 font-bold shadow-lg group-hover:bg-brand-400 group-hover:text-white transition-all flex items-center justify-center gap-2">
                      Book Tickets
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {trains.length === 0 && !loading && (
              <div className="text-center py-20 opacity-50">
                <div className="text-6xl mb-4">🚆</div>
                <p className="text-slate-400 text-lg">Search for trains to see results here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
