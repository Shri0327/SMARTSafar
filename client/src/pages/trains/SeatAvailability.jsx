import { useMemo, useState } from "react";
import PageLayout from "../../components/layout/PageLayout";
import StationAutocomplete from "../../components/trains/StationAutocomplete";
import CoachStrip from "../../components/seats/CoachStrip";
import SeatMap3Tier from "../../components/seats/SeatMap3Tier";
import SeatMapCabin from "../../components/seats/SeatMapCabin";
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
  const [selectedCoach, setSelectedCoach] = useState("");

  const canLoadTrain = useMemo(() => trainNumber.trim().length > 0, [trainNumber]);

  const canCheck = useMemo(() => {
    return (
      !!train?.train_id &&
      !!classCode &&
      fromStation?.station_id &&
      toStation?.station_id &&
      !!journeyDate
    );
  }, [train, classCode, fromStation, toStation, journeyDate]);

  const loadTrain = async () => {
    setMsg("");
    setSeats([]);
    setTrain(null);
    setClasses([]);
    setClassCode("");
    setSelectedCoach("");

    const tn = trainNumber.trim();
    if (!tn) {
      setMsg("Enter a train number.");
      return;
    }

    setLoading(true);
    try {
      const data = await fetchTrainByNumber(tn);
      if (!data?.train_id) {
        setMsg("Train not found in database.");
        return;
      }
      setTrain(data);

      const cls = (await fetchTrainClasses(data.train_id)) || [];
      setClasses(cls);
      setClassCode(cls[0] || "");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to load train");
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    setMsg("");
    setSeats([]);

    if (!canCheck) {
      setMsg("Fill train, from/to, date and class first.");
      return;
    }

    setLoading(true);
    try {
      const seatData = await fetchAvailableSeats({
        trainId: train.train_id,
        journeyDate,
        fromStationId: fromStation.station_id,
        toStationId: toStation.station_id,
        classCode,
      });

      setSeats(seatData || []);

      const coachList = Array.from(new Set((seatData || []).map((s) => s.coach_number))).filter(Boolean);
      setSelectedCoach((prev) => (prev && coachList.includes(prev) ? prev : (coachList[0] || "")));

      if (!seatData?.length) setMsg("No seats found for the selected segment/class.");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to check availability");
    } finally {
      setLoading(false);
    }
  };

  const coachNumbers = useMemo(() => {
    const set = new Set((seats || []).map((s) => s.coach_number).filter(Boolean));
    return Array.from(set);
  }, [seats]);

  const activeCoachSeats = useMemo(() => {
    if (!selectedCoach) return [];
    return (seats || []).filter((s) => String(s.coach_number) === String(selectedCoach));
  }, [seats, selectedCoach]);

  const seatNumbers = useMemo(() => {
    return (activeCoachSeats || [])
      .map((s) => Number.parseInt(String(s.seat_number), 10))
      .filter((n) => !Number.isNaN(n));
  }, [activeCoachSeats]);

  const bookedSet = useMemo(() => {
    const set = new Set();
    activeCoachSeats.forEach((s) => {
      const n = Number.parseInt(String(s.seat_number), 10);
      if (!Number.isNaN(n) && String(s.status).toUpperCase() === "BOOKED") set.add(n);
    });
    return set;
  }, [activeCoachSeats]);

  return (
    <PageLayout title="Seats">
      <div className="max-w-7xl mx-auto space-y-8">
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

            <div className="lg:col-span-1">
              <button
                onClick={loadTrain}
                disabled={loading || !canLoadTrain}
                className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Loading..." : "Load Train"}
              </button>
              {train && (
                <div className="text-xs text-slate-400 mt-2">
                  Loaded: <span className="text-slate-200 font-semibold">{train.train_number}</span> • {train.train_name}
                </div>
              )}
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
                Class Filter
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
                disabled={loading || !canCheck}
                className="w-full py-4 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-bold rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Checking..." : "Show Seats"}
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
          <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-white">
                  Seats ({classCode}):{" "}
                  <span className="text-slate-200">{seats.length}</span>
                </h3>
                <div className="text-xs text-slate-400">
                  Segment {fromStation?.station_name} → {toStation?.station_name} • {journeyDate}
                </div>
              </div>

              <div className="mt-4">
                <CoachStrip
                  coaches={coachNumbers}
                  selectedCoach={selectedCoach}
                  onSelect={setSelectedCoach}
                />
              </div>
            </div>

            {(() => {
              const is3Tier = classCode === "SL" || classCode === "3A" || classCode === "3AC";
              const isCabin = classCode === "1A" || classCode === "2A";

              if (is3Tier) {
                return (
                  <SeatMap3Tier
                    seatNumbers={seatNumbers}
                    bookedSet={bookedSet}
                    selectedSet={new Set()}
                    readonly
                  />
                );
              }

              if (isCabin) {
                return (
                  <SeatMapCabin
                    seatNumbers={seatNumbers}
                    bookedSet={bookedSet}
                    selectedSet={new Set()}
                    readonly
                    cabinSize={classCode === "1A" ? 2 : 4}
                    showCabinLabels={classCode !== "1A"}
                  />
                );
              }

              return (
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8">
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                    {activeCoachSeats.map((s) => (
                      <div
                        key={s.seat_id}
                        className={[
                          "rounded-xl border p-3 text-sm text-center",
                          String(s.status).toUpperCase() === "BOOKED"
                            ? "bg-slate-900/50 border-slate-700 text-slate-500"
                            : "bg-white/5 border-white/10 text-slate-100",
                        ].join(" ")}
                      >
                        <div className="font-bold">{s.seat_number}</div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          {s.status}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
