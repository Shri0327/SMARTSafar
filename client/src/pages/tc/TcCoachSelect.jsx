import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import TcLayout from "../../components/layout/TcLayout";
import TcTrainVisualizer from "../../components/tc/TcTrainVisualizer";
import { getTcCoaches } from "../../api/ticketCollector.api";

export default function TcCoachSelect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const trainQuery = searchParams.get("trainQuery");
  const journeyDate = searchParams.get("journeyDate");

  const [coaches, setCoaches] = useState([]);
  const [trainName, setTrainName] = useState("");
  const [trainNumber, setTrainNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!trainQuery || !journeyDate) {
      setError("Missing train number or journey date");
      setLoading(false);
      return;
    }

    const fetchCoaches = async () => {
      try {
        const res = await getTcCoaches(trainQuery, journeyDate);
        setCoaches(res.data.coaches);
        setTrainName(res.data.trainName);
        setTrainNumber(res.data.trainNumber);
      } catch (err) {
        setError("Failed to load coaches");
      } finally {
        setLoading(false);
      }
    };

    fetchCoaches();
  }, [trainQuery, journeyDate]);

  const handleCoachSelect = (coachNumber, coachId) => {
    navigate(
      `/tc/verify-coach?trainQuery=${encodeURIComponent(trainQuery)}&journeyDate=${journeyDate}&coachId=${coachId}&coachNumber=${coachNumber}`,
    );
  };

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <TcLayout title="Select Coach">
        <div className="text-center text-white mt-20">Loading Coaches...</div>
      </TcLayout>
    );
  }

  /* ================= ERROR ================= */

  if (error) {
    return (
      <TcLayout title="Select Coach">
        <div className="text-center text-red-400 mt-20">{error}</div>
      </TcLayout>
    );
  }

  /* ================= UI ================= */

  return (
    <TcLayout title={`Coaches - (${trainNumber}) ${trainName}`}>
      {/* TOP ACTION BAR */}
      <div className="max-w-6xl mx-auto px-4 mb-6 flex justify-end">
        <Link
          to={`/tc/chart?trainQuery=${encodeURIComponent(trainQuery)}&journeyDate=${journeyDate}`}
          className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-all flex items-center gap-2"
        >
          View Reservation Chart
        </Link>
      </div>

      {/* TRAIN VISUALIZER */}
      <TcTrainVisualizer
        coaches={coaches}
        onCoachClick={(c) => handleCoachSelect(c.coach_number, c.coach_id)}
      />

      {/* COACH GRID */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {coaches.map((coach) => {
            const verified = coach.verified_count || 0;
            const total = coach.total_seats || 0;
            const percent = total ? Math.round((verified / total) * 100) : 0;

            let bgClass = "bg-slate-800";
            if (percent === 100) bgClass = "bg-green-800";
            else if (percent > 0) bgClass = "bg-indigo-900";

            return (
              <button
                key={coach.coach_id}
                onClick={() =>
                  handleCoachSelect(coach.coach_number, coach.coach_id)
                }
                className={`p-4 rounded-xl border border-white/10 ${bgClass}
                  hover:opacity-90 transition-all flex flex-col items-center
                  justify-center space-y-2`}
              >
                <div className="mb-3 p-3 bg-white/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-white"
                  >
                    <rect x="4" y="3" width="16" height="16" rx="2" />
                    <path d="M4 11h16" />
                    <path d="M12 3v8" />
                    <path d="M8 19l-2 3" />
                    <path d="M16 19l2 3" />
                    <circle cx="8" cy="15" r="1" fill="currentColor" />
                    <circle cx="16" cy="15" r="1" fill="currentColor" />
                  </svg>
                </div>

                <div className="text-2xl font-bold text-white">
                  {coach.coach_number}
                </div>

                <div className="text-xs text-slate-300">
                  {verified} / {total} Verified
                </div>

                <div className="w-full h-1 bg-slate-700/50 rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-green-400 transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </TcLayout>
  );
}
