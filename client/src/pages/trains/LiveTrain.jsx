import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

import PageLayout from "../../components/layout/PageLayout";
import LiveTrainStatus from "../../components/LiveTrainStatus.jsx";
import { fetchAllTrains, fetchLiveTrainStatus } from "../../api/train.api";

export default function LiveTrain() {
  const location = useLocation();

  // Search & Data State
  const [trainNo, setTrainNo] = useState(location.state?.query || "");
  const [trainData, setTrainData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Autocomplete State
  const [allTrains, setAllTrains] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const loadTrainList = async () => {
      try {
        const data = await fetchAllTrains();
        setAllTrains(data);
      } catch (err) {
        console.error("Failed to load train list:", err);
      }
    };
    loadTrainList();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadLiveTrainStatus = async (query) => {
    if (!query) return;

    setLoading(true);
    setError(null);
    setTrainData(null);
    setShowSuggestions(false);

    try {
      const cleanTrainNo = query.split(" ")[0].trim();
      const res = await fetchLiveTrainStatus(cleanTrainNo);
      setTrainData(res.data);
    } catch (err) {
      console.error(err);
      setError("Could not fetch train status. Please verify the train number.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location.state?.query) {
      loadLiveTrainStatus(location.state.query);
    }
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setTrainNo(val);

    if (val.length > 1) {
      const filtered = allTrains
        .filter(
          (t) =>
            t.trainNo.startsWith(val) ||
            t.trainName.toLowerCase().includes(val.toLowerCase())
        )
        .slice(0, 10);

      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (train) => {
    const val = `${train.trainNo} - ${train.trainName}`;
    setTrainNo(val);
    setSuggestions([]);
    setShowSuggestions(false);
    loadLiveTrainStatus(train.trainNo);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    loadLiveTrainStatus(trainNo);
  };

  return (
    <PageLayout title="Live Train Status">
      <div className="max-w-4xl mx-auto space-y-12 min-h-screen pb-20 relative z-10">

        {/* HERO SEARCH AREA */}
        <div className="relative">
          {/* Background Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-600/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-4">Track Your Train</h2>
            <p className="text-slate-400 text-lg">Real-time status updates with precision tracking.</p>
          </div>

          <div className="relative max-w-2xl mx-auto" ref={searchRef}>
            <form onSubmit={handleSubmit} className="relative flex bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl shadow-brand-900/20 ring-1 ring-white/5">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Search by Train Number or Name..."
                  value={trainNo}
                  onChange={handleInputChange}
                  onFocus={() => trainNo.length > 1 && setShowSuggestions(true)}
                  className="w-full h-full bg-transparent text-lg font-medium text-white placeholder:text-slate-500 px-6 outline-none"
                />

                {/* AUTOCOMPLETE */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-4 bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 max-h-80 overflow-y-auto z-50 py-2 custom-scrollbar">
                    {suggestions.map((train) => (
                      <div
                        key={train.trainNo}
                        onClick={() => handleSuggestionClick(train)}
                        className="px-6 py-4 hover:bg-white/5 cursor-pointer transition-colors border-b border-white/5 last:border-none group"
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-white group-hover:text-brand-300 transition-colors">
                            {train.trainNo}
                          </span>
                          <span className="text-[10px] font-bold tracking-wider text-brand-200 bg-brand-500/20 border border-brand-500/30 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                            LIVE
                          </span>
                        </div>
                        <div className="text-sm text-slate-300 font-medium group-hover:text-white transition-colors">
                          {train.trainName}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {train.from} → {train.to}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-brand-600 hover:bg-brand-500 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-brand-600/30 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed border border-white/10"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Tracking
                  </span>
                ) : "Track"}
              </button>
            </form>
          </div>
        </div>

        {/* RESULTS AREA */}
        <div className="transition-all duration-500">
          {error && (
            <div className="max-w-2xl mx-auto bg-red-500/10 border border-red-500/20 text-red-200 p-6 rounded-2xl text-center backdrop-blur-md animate-fade-in-up">
              {error}
            </div>
          )}

          {trainData?.stations?.length > 0 && (
            <div className="bg-slate-900/60 backdrop-blur-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/10 animate-fade-in-up">
              {/* Header Info */}
              <div className="bg-white/5 p-8 border-b border-white/10 flex justify-between items-center">
                <div>
                  <div className="text-xs font-bold text-brand-400 uppercase tracking-widest mb-1">Live Status</div>
                  <h1 className="text-3xl font-display font-bold text-white">
                    {trainData.train_no}
                  </h1>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-slate-400 animate-pulse">Live Tracking</span>
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.6)]"></div>
                </div>
              </div>

              <div className="p-4">
                <LiveTrainStatus
                  stations={trainData.stations}
                  train_no={trainData.train_no}
                />
              </div>
            </div>
          )}

          {trainData && trainData.stations?.length === 0 && !loading && (
            <div className="text-center text-slate-500 py-10 font-light">
              No live station data available for this train.
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
