import { useMemo, useState } from "react";
import PageLayout from "../../components/layout/PageLayout";
import StationAutocomplete from "../../components/trains/StationAutocomplete";
import {
  fetchTrainByNumber,
  fetchTrainClasses,
  fetchAvailableSeats,
} from "../../api/train.api";

export default function SeatAvailability() {
  const [trainNumber, setTrainNumber] = useState("");
  const [train, setTrain] = useState(null);

  const [fromStation, setFromStation] = useState(null);
  const [toStation, setToStation] = useState(null);
  const [journeyDate, setJourneyDate] = useState("");

  const [classes, setClasses] = useState([]);
  const [classCode, setClassCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const [seats, setSeats] = useState([]);

  const canSearch = useMemo(() => {
    return (
      trainNumber.trim() &&
      fromStation?.station_id &&
      toStation?.station_id &&
      journeyDate
    );
  }, [trainNumber, fromStation, toStation, journeyDate]);

  const checkAvailability = async () => {
    setMsg("");
    setSeats([]);

    const tn = trainNumber.trim();
    if (!tn) {
      setMsg("Enter a train number.");
      return;
    }
    if (!fromStation?.station_id || !toStation?.station_id) {
      setMsg("Select both From and To stations.");
      return;
    }
    if (!journeyDate) {
      setMsg("Select journey date.");
      return;
    }

    setLoading(true);
    try {
      // 1) Resolve train (only if not already loaded or number changed)
      let effectiveTrain = train;
      let effectiveClassCode = classCode;
      if (!effectiveTrain || String(effectiveTrain.train_number) !== tn) {
        const data = await fetchTrainByNumber(tn);
        if (!data?.train_id) {
          setMsg("Train not found in database.");
          return;
        }
        effectiveTrain = data;
        setTrain(data);

        const cls = await fetchTrainClasses(data.train_id);
        setClasses(cls || []);
        // pick a class if user didn't choose or it's not valid
        if (!effectiveClassCode || !cls?.includes(effectiveClassCode)) {
          effectiveClassCode = (cls && cls[0]) || "";
          setClassCode(effectiveClassCode);
        }
      }

      // 2) Fetch available seats
      const seatData = await fetchAvailableSeats({
        trainId: effectiveTrain.train_id,
        journeyDate,
        fromStationId: fromStation.station_id,
        toStationId: toStation.station_id,
        classCode: effectiveClassCode || classCode,
      });

      setSeats(seatData || []);
      if (!seatData?.length)
        setMsg("No seats available for the selected segment/class.");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to check availability");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout title="Seat Availability">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8 md:p-10">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-200 uppercase tracking-wider">
                Train Number
              </label>
              <input
                value={trainNumber}
                onChange={(e) => setTrainNumber(e.target.value)}
                type="text"
                placeholder="e.g. 12951"
                className="w-full bg-slate-800/50 text-white placeholder-slate-400 p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <StationAutocomplete
                label="From Station"
                placeholder="Source"
                onSelect={setFromStation}
              />
            </div>

            <div className="space-y-2">
              <StationAutocomplete
                label="To Station"
                placeholder="Destination"
                onSelect={setToStation}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-200 uppercase tracking-wider">
                Journey Date
              </label>
              <input
                type="date"
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                className="w-full bg-slate-800/50 text-white p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div className="space-y-2 lg:col-span-2">
              <label className="text-xs font-bold text-brand-200 uppercase tracking-wider">
                Class
              </label>
              <select
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                className="w-full bg-slate-800/50 text-white p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
              >
                {classes.length === 0 ? (
                  <option value="">Load a train first</option>
                ) : (
                  classes.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="lg:col-span-2">
              <button
                onClick={checkAvailability}
                disabled={loading || !canSearch}
                className="w-full py-4 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-bold rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Checking..." : "Check Availability"}
              </button>
            </div>
          </div>

          {msg && (
            <div className="mt-6 text-sm text-center text-amber-200 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3">
              {msg}
            </div>
          )}
        </div>

        {seats?.length > 0 && (
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-white">
                Available Seats:{" "}
                <span className="text-emerald-300">{seats.length}</span>
              </h3>
              <div className="text-xs text-slate-400">
                Showing first 20 seats • segment {fromStation?.station_name} →{" "}
                {toStation?.station_name}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {seats.slice(0, 20).map((s) => (
                <div
                  key={s.seat_id}
                  className="bg-slate-900/70 border border-white/10 rounded-xl p-3 text-sm"
                >
                  <div className="font-semibold text-slate-100">
                    {s.coach_number
                      ? `${s.coach_number}-${s.seat_number}`
                      : s.seat_number}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {`Class: ${s.class_code || classCode || "-"}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
