import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import PageLayout from "../../components/layout/PageLayout";
import TrainTimeline from "../../components/trains/TrainTimeline";

export default function SearchPage() {
  const location = useLocation();
  const [query, setQuery] = useState(location.state?.query || "");
  const [trainData, setTrainData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTrainStatus = async (trainNo) => {
    if (!trainNo) return;

    setLoading(true);
    setError(null);
    setTrainData(null);

    try {
      // Extract number if the user typed "12345 - Express"
      const cleanTrainNo = trainNo.split(" ")[0].trim();

      const response = await axios.get(`http://localhost:4000/api/scrape/train/${cleanTrainNo}`);
      setTrainData(response.data);
    } catch (err) {
      console.error("Error fetching train status:", err);
      setError("Could not fetch status. Please check the train number and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query) {
      fetchTrainStatus(query);
    }
  }, []); // Run once on mount if query exists

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTrainStatus(query);
  };

  return (
    <PageLayout title="Live Train Status">
      <div className="max-w-4xl mx-auto p-4 space-y-6">

        {/* Search Input Section */}
        <form onSubmit={handleSearch} className="flex gap-4">
          <input
            type="text"
            placeholder="Enter Train Number (e.g., 12951)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 p-4 rounded-xl border border-gray-200 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none text-lg"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Checking..." : "Check Status"}
          </button>
        </form>

        {/* Content Area */}
        <div className="min-h-[400px]">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-500 animate-pulse">Fetching live status...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-100 text-center shadow-sm">
              <p className="font-semibold">{error}</p>
            </div>
          )}

          {!loading && !error && trainData && (
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              <TrainTimeline data={trainData} />
            </div>
          )}

          {!loading && !error && !trainData && (
            <div className="text-center text-gray-400 py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <p>Enter a train number to see its live running status</p>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
