import { useState } from "react";
import { fetchTrainStatus } from "../services/trainStatusService";
import JourneySlider from "./JourneySlider";

export default function TrainStatus() {
    const [trainNo, setTrainNo] = useState("");
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleFetch = async () => {
        if (!/^\d{4,5}$/.test(trainNo)) {
            setError("Please enter a valid 4–5 digit train number (e.g. 12951)");
            return;
        }

        try {
            setLoading(true);
            setError(null);
            setData(null);

            const result = await fetchTrainStatus(trainNo);
            setData(result);
        } catch (err) {
            setError(err.message || "Failed to fetch train status");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 max-w-5xl mx-auto">
            <h2 className="text-xl font-semibold mb-4">
                Train Running Status
            </h2>

            <div className="flex gap-2 mb-4">
                <input
                    type="text"
                    placeholder="Enter 5-digit Train Number (e.g. 12951)"
                    value={trainNo}
                    onChange={(e) => setTrainNo(e.target.value)}
                    className="border px-3 py-2 rounded w-64"
                />

                <button
                    onClick={handleFetch}
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-60"
                >
                    {loading ? "Fetching..." : "Get Status"}
                </button>
            </div>

            {/* ERROR */}
            {error && <p className="text-red-600 mb-4">{error}</p>}

            {/* 🔥 IMPORTANT: THIS MUST BE THE ONLY RENDER */}
            {data && data.stations && (
                <JourneySlider stations={data.stations} />
            )}

            {/* FALLBACK */}
            {data && data.stations?.length === 0 && (
                <p className="text-gray-500">
                    No live station data available.
                </p>
            )}
        </div>
    );
}
