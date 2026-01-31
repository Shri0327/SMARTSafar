import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  fetchTrainClasses,
  fetchAvailableSeats,
  fetchFare,
  fetchLiveTrainStatus,
} from "../../api/train.api";
import { checkoutBooking } from "../../api/booking.api";
import SeatIcon from "../../components/common/SeatIcon";
import PageLayout from "../../components/layout/PageLayout";
import TrainRouteProgress from "../../components/trains/TrainRouteProgress";

export default function BookSeats() {
  const [sp] = useSearchParams();
  const trainId = sp.get("trainId");
  const trainNumber = sp.get("trainNumber");
  const journeyDate = sp.get("journeyDate");
  const fromStationId = sp.get("fromStationId");
  const toStationId = sp.get("toStationId");
  const fromStationName = sp.get("fromStationName");
  const toStationName = sp.get("toStationName");
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [classCode, setClassCode] = useState("");
  const [passengerCount, setPassengerCount] = useState(1);

  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState(new Set());

  const [passengers, setPassengers] = useState([
    { name: "", age: "", gender: "M" },
  ]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirmedPNR, setConfirmedPNR] = useState(null);
  const [fare, setFare] = useState(null);
  const [showBooked, setShowBooked] = useState(true);

  const [liveStations, setLiveStations] = useState([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState("");

  useEffect(() => {
    if (!trainId) return;
    fetchTrainClasses(trainId).then((data) => {
      setClasses(data || []);
      setClassCode((data && data[0]) || "");
    });
  }, [trainId]);

  useEffect(() => {
    // Running status is meaningful for *today's* train only.
    if (!trainNumber || !journeyDate) return;

    const today = new Date().toISOString().slice(0, 10);
    if (journeyDate !== today) return;

    let ignore = false;
    setLiveLoading(true);
    setLiveError("");

    fetchLiveTrainStatus(trainNumber)
      .then((res) => {
        if (ignore) return;
        const stations = res?.data?.stations || [];
        setLiveStations(stations);
      })
      .catch((e) => {
        if (ignore) return;
        setLiveStations([]);
        setLiveError(
          e?.response?.data?.error || "Failed to fetch live running status",
        );
      })
      .finally(() => {
        if (ignore) return;
        setLiveLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [trainNumber, journeyDate]);

  useEffect(() => {
    setPassengers((prev) =>
      Array.from(
        { length: passengerCount },
        (_, i) => prev[i] ?? { name: "", age: "", gender: "M" },
      ),
    );
    setSelected(new Set());
    setFare(null);
    setConfirmedPNR(null);
  }, [passengerCount]);

  useEffect(() => {
    setFare(null);
    setSelected(new Set());
    setConfirmedPNR(null);
  }, [classCode]);

  const selectedIds = useMemo(() => Array.from(selected), [selected]);

  const toggleSeat = (seatId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(seatId)) next.delete(seatId);
      else {
        if (next.size >= passengerCount) return next;
        next.add(seatId);
      }
      return next;
    });
  };

  const loadSeats = async () => {
    setMsg("");
    setConfirmedPNR(null);
    if (
      !trainId ||
      !journeyDate ||
      !fromStationId ||
      !toStationId ||
      !classCode
    ) {
      setMsg("Missing booking details.");
      return;
    }

    setLoading(true);
    try {
      const seatData = await fetchAvailableSeats({
        trainId,
        journeyDate,
        fromStationId,
        toStationId,
        classCode,
      });
      setSeats(seatData || []);
      setSelected(new Set());
      const fareData = await fetchFare(trainId, {
        fromStationId,
        toStationId,
        classCode,
        passengers: passengerCount,
      });
      setFare(fareData);
    } catch (e) {
      setFare(null);
      setMsg(e?.response?.data?.message || "Failed to load info");
    } finally {
      setLoading(false);
    }
  };

  const confirmBooking = async () => {
    setMsg("");
    if (
      !fare ||
      selectedIds.length !== passengerCount ||
      passengers.some((p) => !p.name.trim())
    ) {
      setMsg("Please complete all details and select seats.");
      return;
    }

    setLoading(true);
    try {
      const res = await checkoutBooking({
        trainId: Number(trainId),
        journeyDate,
        fromStationId: Number(fromStationId),
        toStationId: Number(toStationId),
        passengers: passengers.map((p) => ({
          name: p.name,
          age: p.age ? Number(p.age) : null,
          gender: p.gender,
        })),
        selectedSeatIds: selectedIds.map(Number),
        amount: Number(fare.total_fare ?? 0),
      });

      setConfirmedPNR(res?.data?.pnr);
      setMsg("✅ Booking confirmed!");
    } catch (e) {
      setMsg(e?.response?.data?.error || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-indigo-500/30">
      {/* TOP NAV / HEADER */}
      <div className="bg-slate-900/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold font-display tracking-tight text-white flex items-center gap-2">
              <span className="text-indigo-400">SELECT SEATS</span>
              <span className="text-slate-600">/</span>
              <span className="text-sm font-mono text-slate-400">
                #{trainId}
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs uppercase font-bold text-slate-500 tracking-wider hidden md:block">
              {fromStationId} ➔ {toStationId}
            </div>
            <div className="bg-indigo-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-indigo-500/20">
              {journeyDate}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT: COACH MAP (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Control Bar (Glassmorphism) */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex flex-wrap md:flex-nowrap gap-4 items-end shadow-xl">
            <div className="w-full md:w-auto flex-1">
              <label className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider mb-1 block">
                Class
              </label>
              <select
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              >
                {classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-1/2 md:w-auto md:min-w-[140px]">
              <label className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider mb-1 block">
                Travelers
              </label>
              <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl px-2">
                <button
                  onClick={() =>
                    setPassengerCount(Math.max(1, passengerCount - 1))
                  }
                  className="p-2 text-slate-400 hover:text-white transition-colors text-lg font-bold"
                >
                  -
                </button>
                <span className="flex-1 text-center font-mono font-bold">
                  {passengerCount}
                </span>
                <button
                  onClick={() =>
                    setPassengerCount(Math.min(6, passengerCount + 1))
                  }
                  className="p-2 text-slate-400 hover:text-white transition-colors text-lg font-bold"
                >
                  +
                </button>
              </div>
            </div>
            <button
              onClick={loadSeats}
              disabled={loading}
              className="w-auto md:flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm uppercase tracking-wide py-3 px-6 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Searching..." : "Show Map"}
            </button>
          </div>

          {/* VIEW CONTROLS */}
          {seats.length > 0 && (
            <div className="flex justify-end px-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-white transition-colors">
                  Show Booked Seats
                </span>
                <div
                  className={`relative w-11 h-6 rounded-full transition-colors border ${showBooked
                    ? "bg-indigo-600 border-indigo-500"
                    : "bg-slate-800 border-slate-600"
                    }`}
                  onClick={() => setShowBooked(!showBooked)}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform transform shadow-sm ${showBooked ? "translate-x-5" : "translate-x-0"
                      }`}
                  ></div>
                </div>
              </label>
            </div>
          )}

          {/* LIVE RUNNING (only for today's journey) */}
          {journeyDate === new Date().toISOString().slice(0, 10) &&
            trainNumber && (
              <div className="space-y-2">
                {liveLoading && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-slate-400">
                    Fetching live running status…
                  </div>
                )}
                {!liveLoading && liveError && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-sm text-red-200">
                    {liveError}
                  </div>
                )}
                {!liveLoading && !liveError && liveStations?.length > 0 && (
                  <TrainRouteProgress
                    stations={liveStations}
                    trainNo={trainNumber}
                    lastUpdatedText="Source: ConfirmTkt (scrape)"
                    fromStationName={fromStationName}
                    toStationName={toStationName}
                  />
                )}
              </div>
            )}

          {/* THE VISUAL MAP CONTAINER */}
          <div className="bg-slate-900 border border-white/5 rounded-3xl p-1 shadow-2xl overflow-hidden min-h-[500px] relative">
            {!loading && seats.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
                <svg
                  className="w-16 h-16 mb-4 opacity-20"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <p className="text-sm font-medium">
                  Select Class & Passengers to Load Map
                </p>
              </div>
            )}

            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-10 transition-all">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <span className="text-indigo-400 font-bold text-sm tracking-widest uppercase">
                    Loading Coach Layout...
                  </span>
                </div>
              </div>
            )}

            {/* LEGEND */}
            {seats.length > 0 && (
              <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur rounded-lg p-2 border border-white/10 flex flex-col gap-2 shadow-lg">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-white border border-slate-500 rounded-sm"></div>{" "}
                  <span className="text-[10px] font-bold text-white uppercase">
                    Avail
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-slate-800 border border-slate-700 rounded-sm"></div>{" "}
                  <span className="text-[10px] font-bold text-slate-500 uppercase">
                    Booked
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-indigo-500 border border-indigo-400 rounded-sm shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div>{" "}
                  <span className="text-[10px] font-bold text-indigo-300 uppercase">
                    Selected
                  </span>
                </div>
              </div>
            )}

            <div className="p-8 h-full overflow-auto custom-scrollbar">
              {/* COACH RENDERER */}
              {seats.length > 0 &&
                (() => {
                  const isCC =
                    classCode.includes("CC") ||
                    classCode.includes("EC") ||
                    classCode.includes("2S");
                  const seatsByCoach = seats.reduce((acc, seat) => {
                    const c = seat.coach_number;
                    if (!acc[c]) acc[c] = [];
                    acc[c].push(seat);
                    return acc;
                  }, {});

                  return Object.keys(seatsByCoach).map((coachNum) => {
                    const coachSeats = seatsByCoach[coachNum];
                    return (
                      <div key={coachNum} className="mb-16">
                        <div className="text-center mb-4">
                          <span className="inline-block bg-slate-800 text-slate-300 text-xs font-bold px-3 py-1 rounded-full border border-slate-700 uppercase tracking-widest">
                            Coach {coachNum}
                          </span>
                        </div>

                        {/* REALISTIC COACH CONTAINER */}
                        <div className="relative bg-slate-200 rounded-[2.5rem] p-3 shadow-[inset_0_4px_20px_rgba(0,0,0,0.2)] max-w-2xl mx-auto border-4 border-slate-400">
                          {/* Exterior Windows Pattern (Decoration) */}
                          <div className="absolute -left-1 top-12 bottom-12 w-1 bg-slate-400 flex flex-col justify-around py-4">
                            {[...Array(6)].map((_, i) => (
                              <div
                                key={i}
                                className="h-6 bg-slate-900/20 w-full mb-8 rounded-r"
                              ></div>
                            ))}
                          </div>
                          <div className="absolute -right-1 top-12 bottom-12 w-1 bg-slate-400 flex flex-col justify-around py-4">
                            {[...Array(6)].map((_, i) => (
                              <div
                                key={i}
                                className="h-6 bg-slate-900/20 w-full mb-8 rounded-l"
                              ></div>
                            ))}
                          </div>

                          {/* Interior Floor */}
                          <div className="bg-[#e2e8f0] rounded-[2rem] p-6 min-h-[400px]">
                            {isCC ? (
                              // --- CHAIR CAR LAYOUT (Visual Grid) ---
                              <div className="flex flex-col gap-6">
                                {Array.from({
                                  length: Math.ceil(coachSeats.length / 5),
                                }).map((_, i) => (
                                  <div
                                    key={i}
                                    className="flex justify-between items-center px-4"
                                  >
                                    {/* Left Side (3 Seats) */}
                                    <div className="flex gap-2">
                                      {coachSeats
                                        .slice(i * 5, i * 5 + 3)
                                        .map((s) => (
                                          <SeatIcon
                                            key={s.seat_id}
                                            type="CHAIR"
                                            className="transform hover:-translate-y-1"
                                            label={s.seat_number}
                                            subLabel={s.seat_type}
                                            status={
                                              selected.has(s.seat_id)
                                                ? "SELECTED"
                                                : s.status || "AVAILABLE"
                                            }
                                            onClick={() =>
                                              toggleSeat(s.seat_id)
                                            }
                                          />
                                        ))}
                                    </div>
                                    {/* Aisle */}
                                    <div className="w-8 flex justify-center">
                                      <div className="h-full w-px bg-slate-300 dashed"></div>
                                    </div>
                                    {/* Right Side (2 Seats) */}
                                    <div className="flex gap-2">
                                      {coachSeats
                                        .slice(i * 5 + 3, i * 5 + 5)
                                        .map((s) => (
                                          <SeatIcon
                                            key={s.seat_id}
                                            type="CHAIR"
                                            className="transform hover:-translate-y-1"
                                            label={s.seat_number}
                                            subLabel={s.seat_type}
                                            status={
                                              selected.has(s.seat_id)
                                                ? "SELECTED"
                                                : s.status || "AVAILABLE"
                                            }
                                            onClick={() =>
                                              toggleSeat(s.seat_id)
                                            }
                                          />
                                        ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              // --- SLEEPER LAYOUT (Visual Compartments) ---
                              <div className="flex flex-col gap-6">
                                {Array.from({
                                  length: Math.ceil(coachSeats.length / 8),
                                }).map((_, i) => (
                                  <div
                                    key={i}
                                    className="flex gap-8 relative p-2 border border-slate-300/50 rounded-lg"
                                  >
                                    <div className="w-2/3 grid grid-cols-2 gap-x-12 gap-y-2">
                                      {/* Berths Left */}
                                      <div className="flex flex-col-reverse gap-2">
                                        {coachSeats
                                          .slice(i * 8, i * 8 + 3)
                                          .map((s) => (
                                            <SeatIcon
                                              key={s.seat_id}
                                              type="BERTH"
                                              className="w-[70px] h-[35px]"
                                              label={s.seat_number}
                                              subLabel={s.seat_type}
                                              status={
                                                selected.has(s.seat_id)
                                                  ? "SELECTED"
                                                  : s.status || "AVAILABLE"
                                              }
                                              onClick={() =>
                                                toggleSeat(s.seat_id)
                                              }
                                            />
                                          ))}
                                      </div>
                                      {/* Berths Right (Facing) */}
                                      <div className="flex flex-col-reverse gap-2">
                                        {coachSeats
                                          .slice(i * 8 + 3, i * 8 + 6)
                                          .map((s) => (
                                            <SeatIcon
                                              key={s.seat_id}
                                              type="BERTH"
                                              className="w-[70px] h-[35px]"
                                              label={s.seat_number}
                                              subLabel={s.seat_type}
                                              status={
                                                selected.has(s.seat_id)
                                                  ? "SELECTED"
                                                  : s.status || "AVAILABLE"
                                              }
                                              onClick={() =>
                                                toggleSeat(s.seat_id)
                                              }
                                            />
                                          ))}
                                      </div>
                                    </div>
                                    {/* Side Berths */}
                                    <div className="w-1/3 flex flex-col justify-between border-l border-slate-300 pl-4">
                                      {coachSeats
                                        .slice(i * 8 + 6, i * 8 + 8)
                                        .reverse()
                                        .map((s) => (
                                          <SeatIcon
                                            key={s.seat_id}
                                            type="BERTH"
                                            className={`w-[70px] h-[35px] ${!showBooked && s.status === 'BOOKED' ? 'invisible' : ''}`}
                                            label={s.seat_number}
                                            subLabel={s.seat_type}
                                            status={
                                              selected.has(s.seat_id)
                                                ? "SELECTED"
                                                : s.status || "AVAILABLE"
                                            }
                                            onClick={() =>
                                              toggleSeat(s.seat_id)
                                            }
                                          />
                                        ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
            </div>
          </div>
        </div>

        {/* RIGHT: DETAILS (4 Cols) */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            {/* 1. Passenger Input */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-xl">
              <h3 className="text-xs font-bold uppercase text-indigo-400 tracking-widest mb-4 flex items-center gap-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Passenger Info
              </h3>
              <div className="space-y-4">
                {passengers.map((p, i) => (
                  <div key={i} className="space-y-2">
                    <div className="text-[10px] uppercase font-bold text-slate-500">
                      Passenger {i + 1}
                    </div>
                    <div className="flex gap-2">
                      <input
                        className="flex-1 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-indigo-500 outline-none transition-colors"
                        placeholder="Full Name"
                        value={p.name}
                        onChange={(e) =>
                          setPassengers((prev) =>
                            prev.map((x, idx) =>
                              idx === i ? { ...x, name: e.target.value } : x,
                            ),
                          )
                        }
                      />
                      <input
                        className="w-16 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none transition-colors"
                        placeholder="Age"
                        value={p.age}
                        onChange={(e) =>
                          setPassengers((prev) =>
                            prev.map((x, idx) =>
                              idx === i ? { ...x, age: e.target.value } : x,
                            ),
                          )
                        }
                      />
                      <select
                        className="bg-slate-800/50 border border-slate-700 rounded-lg px-2 py-2 text-sm text-white focus:border-indigo-500 outline-none transition-colors"
                        value={p.gender}
                        onChange={(e) =>
                          setPassengers((prev) =>
                            prev.map((x, idx) =>
                              idx === i ? { ...x, gender: e.target.value } : x,
                            ),
                          )
                        }
                      >
                        <option value="M">M</option>
                        <option value="F">F</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Fare Breakdown */}
            <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/20 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 blur-[60px] rounded-full"></div>

              <h3 className="text-xs font-bold uppercase text-indigo-300 tracking-widest mb-6 relative z-10">
                Payment Summary
              </h3>

              {fare ? (
                <div className="space-y-4 relative z-10">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-300">
                      Base Fare x {passengerCount}
                    </span>
                    <span className="text-white font-mono">
                      ₹{fare.fare_per_passenger * passengerCount}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-300">GST & Fees</span>
                    <span className="text-white font-mono">
                      ₹{Math.floor(fare.total_fare * 0.05)}
                    </span>
                  </div>
                  <div className="h-px bg-white/10 my-2"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-white font-bold uppercase tracking-wide">
                      Total Payable
                    </span>
                    <span className="text-2xl font-black text-white font-mono">
                      ₹{fare.total_fare}
                    </span>
                  </div>

                  <button
                    onClick={confirmBooking}
                    disabled={loading || selectedIds.length !== passengerCount}
                    className="w-full mt-4 py-4 bg-white text-indigo-900 font-black uppercase tracking-widest rounded-xl hover:bg-indigo-50 hover:scale-[1.02] active:scale-100 transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Processing..." : `Pay ₹${fare.total_fare}`}
                  </button>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400 text-sm italic relative z-10">
                  Select seats to view fare
                </div>
              )}

              {msg && (
                <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-200 text-xs text-center font-bold">
                  {msg}
                </div>
              )}

              {confirmedPNR && (
                <div className="absolute inset-0 z-20 bg-green-600 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
                  <div className="text-white font-bold text-sm uppercase tracking-widest mb-2">
                    Booking Success
                  </div>
                  <div className="text-4xl font-black text-white font-mono mb-4">
                    {confirmedPNR}
                  </div>
                  <button
                    onClick={() => navigate(`/trains/pnr?pnr=${confirmedPNR}`)}
                    className="bg-white text-green-700 px-6 py-2 rounded-full font-bold uppercase text-xs hover:bg-green-50 shadow-lg"
                  >
                    View Ticket
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}