import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";

import PageLayout from "../../components/layout/PageLayout";
import LiveTrainStatus from "../../components/LiveTrainStatus.jsx";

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

    // 1. Fetch Train List on Mount
    useEffect(() => {
        const fetchTrainList = async () => {
            try {
                const res = await axios.get("http://localhost:4000/api/scrape/trains");
                setAllTrains(res.data);
            } catch (err) {
                console.error("Failed to load train list:", err);
            }
        };
        fetchTrainList();
    }, []);

    // 2. Handle Outside Click to Close Dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // 🔗 BACKEND BINDING
    const fetchLiveTrainStatus = async (query) => {
        if (!query) return;

        setLoading(true);
        setError(null);
        setTrainData(null);
        setShowSuggestions(false); // Close dropdown

        try {
            // Allow inputs like "12951 Rajdhani" -> extracts "12951"
            const cleanTrainNo = query.split(" ")[0].trim();

            const response = await axios.get(
                `http://localhost:4000/api/scrape/train/${cleanTrainNo}`
            );

            setTrainData(response.data);
        } catch (err) {
            console.error(err);
            setError("Could not fetch train status. Please verify the train number.");
        } finally {
            setLoading(false);
        }
    };

    // Auto-fetch if query passed from navigation
    useEffect(() => {
        if (location.state?.query) {
            // We use the prop directly to avoid double fetch if state wasn't synced yet
            fetchLiveTrainStatus(location.state.query);
        } else if (trainNo) {
            // Optional: Auto fetch if just state is present? 
            // Better to wait for user action unless it's a direct link behavior
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleInputChange = (e) => {
        const val = e.target.value;
        setTrainNo(val);

        if (val.length > 1) {
            const filtered = allTrains.filter(
                (t) =>
                    t.trainNo.startsWith(val) ||
                    t.trainName.toLowerCase().includes(val.toLowerCase())
            ).slice(0, 10); // Limit to 10 results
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
        fetchLiveTrainStatus(train.trainNo);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        fetchLiveTrainStatus(trainNo);
    };

    return (
        <PageLayout title="Live Train Status">
            <div className="max-w-4xl mx-auto space-y-8 min-h-screen pb-20">
                {/* SEARCH SECTION */}
                <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8 md:p-10 transition-all hover:bg-white/10 duration-500 relative z-50">
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col md:flex-row gap-6 relative"
                        ref={searchRef}
                    >
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Enter Train Name or Number"
                                value={trainNo}
                                onChange={handleInputChange}
                                onFocus={() => trainNo.length > 1 && setShowSuggestions(true)}
                                className="w-full bg-slate-800/50 text-white placeholder-slate-400 p-5 rounded-2xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all hover:bg-slate-800/70 text-lg"
                            />

                            {/* AUTOCOMPLETE DROPDOWN */}
                            {showSuggestions && suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 max-h-80 overflow-y-auto z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                    {suggestions.map((train) => (
                                        <div
                                            key={train.trainNo}
                                            onClick={() => handleSuggestionClick(train)}
                                            className="p-4 hover:bg-indigo-50 cursor-pointer border-b border-gray-50 last:border-none transition-colors group"
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="font-bold text-gray-800 group-hover:text-indigo-700">{train.trainNo}</span>
                                                <span className="text-sm text-gray-500 group-hover:text-indigo-600">{train.trainName}</span>
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1">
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
                            className="px-10 py-5 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-bold text-lg rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-900/30 ring-1 ring-white/20 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Tracking..." : "Track Live"}
                        </button>
                    </form>

                    {/* QUICK CHIPS */}
                    {!trainData && !loading && (
                        <div className="mt-8 flex flex-wrap gap-3 justify-center">
                            {[
                                "12002 Shatabdi",
                                "22436 Vande Bharat",
                                "12951 Rajdhani",
                            ].map((train) => (
                                <button
                                    key={train}
                                    onClick={() => {
                                        const cleanNo = train.split(" ")[0];
                                        setTrainNo(train);
                                        fetchLiveTrainStatus(cleanNo);
                                    }}
                                    className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 hover:border-brand-500/50 text-sm text-slate-300 hover:text-white transition-all"
                                >
                                    {train}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* RESULTS SECTION */}
                <div className="transition-all duration-500 z-0">
                    {loading && (
                        <div className="text-center py-20">
                            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mb-4"></div>
                            <p className="text-slate-400 animate-pulse">
                                Fetching live train status...
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-6 rounded-2xl text-center backdrop-blur-md">
                            {error}
                        </div>
                    )}

                    {trainData?.stations?.length > 0 && (
                        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-white/20 p-6">
                            <LiveTrainStatus
                                stations={trainData.stations}
                                train_no={trainData.train_no}
                            />
                        </div>
                    )}

                    {trainData && trainData.stations?.length === 0 && !loading && (
                        <div className="text-center text-slate-400 py-10">
                            No live station data available for this train.
                        </div>
                    )}
                </div>
            </div>
        </PageLayout>
    );
}
