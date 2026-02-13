import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  fetchTrainClasses,
  fetchAvailableSeats,
  fetchFare,
  fetchLiveTrainStatus,
} from "../../api/train.api";
import {
  checkoutBooking,
  gettrainnameById,
  fetchPNRStatus,
} from "../../api/booking.api";
import SeatIcon from "../../components/common/SeatIcon";
import CoachStrip from "../../components/seats/CoachStrip";
import SeatMap3Tier from "../../components/seats/SeatMap3Tier";
import SeatMapCabin from "../../components/seats/SeatMapCabin";
import TrainRouteProgress from "../../components/trains/TrainRouteProgress";
import PageLayout from "../../components/layout/PageLayout";
import TicketCard from "../../components/trains/TicketCard";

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
  const [trainName, setTrainName] = useState("");
  const [passengerCount, setPassengerCount] = useState(1);

  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [selectedCoach, setSelectedCoach] = useState("");

  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketResult, setTicketResult] = useState(null);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketError, setTicketError] = useState("");

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [paymentStage, setPaymentStage] = useState("idle");
  // idle | processing | success

  const [passengers, setPassengers] = useState([
    { name: "", age: "", gender: "M" },
  ]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirmedPNR, setConfirmedPNR] = useState(null);
  const [fare, setFare] = useState(null);
  const [showBooked, setShowBooked] = useState(false);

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
    if (!trainId) return;
    gettrainnameById(trainId).then((res) => {
      if (res.success) {
        setTrainName(res.data.trainName || "");
      }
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
  const coachNumbers = useMemo(() => {
    const set = new Set(
      (seats || []).map((s) => s.coach_number).filter(Boolean),
    );
    return Array.from(set);
  }, [seats]);

  const availableSeatsOnly = useMemo(() => {
    return (seats || []).filter(
      (s) => String(s.status).toUpperCase() === "AVAILABLE",
    );
  }, [seats]);

  const activeCoachSeats = useMemo(() => {
    if (!selectedCoach) return [];
    return (seats || []).filter(
      (s) => String(s.coach_number) === String(selectedCoach),
    );
  }, [seats, selectedCoach]);

  const activeSeatNumberToId = useMemo(() => {
    const map = new Map();
    activeCoachSeats.forEach((s) => {
      const n = Number.parseInt(String(s.seat_number), 10);
      if (!Number.isNaN(n)) map.set(n, s.seat_id);
    });
    return map;
  }, [activeCoachSeats]);

  const activeBookedSeatNumbers = useMemo(() => {
    const set = new Set();
    activeCoachSeats.forEach((s) => {
      const n = Number.parseInt(String(s.seat_number), 10);
      if (!Number.isNaN(n) && String(s.status).toUpperCase() === "BOOKED")
        set.add(n);
    });
    return set;
  }, [activeCoachSeats]);

  const activeSelectedSeatNumbers = useMemo(() => {
    const set = new Set();
    activeCoachSeats.forEach((s) => {
      if (!selected.has(s.seat_id)) return;
      const n = Number.parseInt(String(s.seat_number), 10);
      if (!Number.isNaN(n)) set.add(n);
    });
    return set;
  }, [activeCoachSeats, selected]);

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

  const openTicketModal = async (pnr) => {
    setTicketModalOpen(true);
    setTicketResult(null);
    setTicketError("");
    setTicketLoading(true);

    try {
      const res = await fetchPNRStatus(pnr);
      setTicketResult(res.data);
    } catch {
      setTicketError("Failed to load ticket");
    } finally {
      setTicketLoading(false);
    }
  };

  const closeTicketModal = () => {
    setTicketModalOpen(false);
    setTicketResult(null);
  };

  const toggleSeatNumber = (seatNo) => {
    const seatId = activeSeatNumberToId.get(seatNo);
    if (!seatId) return;
    toggleSeat(seatId);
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
      const coachList = Array.from(
        new Set((seatData || []).map((s) => s.coach_number)),
      ).filter(Boolean);
      setSelectedCoach((prev) =>
        prev && coachList.includes(prev) ? prev : coachList[0] || "",
      );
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

    if (!fare || passengers.some((p) => !p.name.trim())) {
      setMsg("Please complete passenger details first.");
      return;
    }

    let seatIdsToBook = selectedIds;

    // If user selected nothing, offer auto-assign first available seats.
    if (seatIdsToBook.length === 0) {
      const ok = window.confirm(
        "You haven't selected seats. Do you want us to auto-assign the first available vacant seat(s)?",
      );
      if (!ok) {
        setMsg("Please select seats to continue.");
        return;
      }

      const available = (seats || [])
        .filter((s) => String(s.status).toUpperCase() === "AVAILABLE")
        .map((s) => Number(s.seat_id));

      if (available.length < passengerCount) {
        setMsg("Not enough vacant seats available for auto-assignment.");
        return;
      }

      seatIdsToBook = available.slice(0, passengerCount);
      setSelected(new Set(seatIdsToBook));
    }

    if (seatIdsToBook.length !== passengerCount) {
      setMsg(
        `Please select ${passengerCount} seat(s) (or select none to auto-assign).`,
      );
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
        selectedSeatIds: seatIdsToBook.map(Number),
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
      <PageLayout>
        {/* TOP NAV / HEADER */}
        <div className="bg-slate-900/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold font-display tracking-tight text-white flex items-center gap-2">
                <span className="text-indigo-400">
                  ({trainNumber}) {trainName}
                </span>
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs uppercase font-bold text-slate-500 tracking-wider hidden md:block">
                {fromStationName} ➔ {toStationName}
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
                      setPassengerCount(Math.min(5, passengerCount + 1))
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
                {loading ? "Searching..." : "Select Seats"}
              </button>
            </div>

            {/* VIEW CONTROLS */}
            {seats.length > 0 && (
              <div className="flex justify-end px-2">
                <label className="flex items-center gap-3 cursor-pointer group h-6">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-white transition-colors">
                    Show Available Seats Only
                  </span>
                  <div
                    className={`relative w-11 h-6 rounded-full transition-colors border ${
                      showBooked
                        ? "bg-indigo-600 border-indigo-500"
                        : "bg-slate-800 border-slate-600"
                    }`}
                    onClick={() => setShowBooked(!showBooked)}
                  >
                    <div
                      className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform transform shadow-sm ${
                        showBooked ? "translate-x-5" : "translate-x-0"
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
                  {/* <svg
                  className="w-16 h-16 mb-4 opacity-20"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg> */}
                  <p className="text-sm font-medium">
                    Choose class and number of passengers to select seats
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
                {seats.length > 0 && (
                  <div className="space-y-4">
                    {/* 🔥 TOGGLE RIGHT → AVAILABLE SEATS ONLY */}
                    {showBooked && (
                      <div>
                        <div className="mb-3 text-xs uppercase tracking-widest text-indigo-400 font-bold">
                          Available Seats ({availableSeatsOnly.length})
                        </div>

                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                          {availableSeatsOnly.map((s) => (
                            <SeatIcon
                              key={s.seat_id}
                              type="CHAIR"
                              label={s.seat_number}
                              subLabel={s.coach_number}
                              status={
                                selected.has(s.seat_id)
                                  ? "SELECTED"
                                  : "AVAILABLE"
                              }
                              onClick={() => toggleSeat(s.seat_id)}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ⬅️ TOGGLE LEFT → FULL COACH MAPPING */}
                    {!showBooked && (
                      <>
                        <CoachStrip
                          coaches={coachNumbers}
                          selectedCoach={selectedCoach}
                          onSelect={setSelectedCoach}
                        />

                        {(() => {
                          const seatNumbers = (activeCoachSeats || [])
                            .map((s) =>
                              Number.parseInt(String(s.seat_number), 10),
                            )
                            .filter((n) => !Number.isNaN(n));

                          const bookedSet = activeBookedSeatNumbers;

                          const is3Tier =
                            classCode === "SL" ||
                            classCode === "3A" ||
                            classCode === "3AC";

                          const isCabin =
                            classCode === "1A" || classCode === "2A";

                          if (is3Tier) {
                            return (
                              <SeatMap3Tier
                                seatNumbers={seatNumbers}
                                bookedSet={bookedSet}
                                selectedSet={activeSelectedSeatNumbers}
                                onToggle={toggleSeatNumber}
                              />
                            );
                          }

                          if (isCabin) {
                            return (
                              <SeatMapCabin
                                seatNumbers={seatNumbers}
                                bookedSet={bookedSet}
                                selectedSet={activeSelectedSeatNumbers}
                                onToggle={toggleSeatNumber}
                                cabinSize={classCode === "1A" ? 2 : 4}
                                showCabinLabels={classCode !== "1A"}
                              />
                            );
                          }

                          return (
                            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                              {activeCoachSeats.map((s) => (
                                <SeatIcon
                                  key={s.seat_id}
                                  type="CHAIR"
                                  label={s.seat_number}
                                  subLabel={s.class_code}
                                  status={
                                    selected.has(s.seat_id)
                                      ? "SELECTED"
                                      : s.status || "AVAILABLE"
                                  }
                                  onClick={() => toggleSeat(s.seat_id)}
                                />
                              ))}
                            </div>
                          );
                        })()}
                      </>
                    )}
                  </div>
                )}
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
                                idx === i
                                  ? { ...x, gender: e.target.value }
                                  : x,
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
                      onClick={() => setPaymentOpen(true)}
                      disabled={
                        loading ||
                        !fare ||
                        passengers.some((p) => !p.name.trim()) ||
                        (selectedIds.length !== passengerCount &&
                          selectedIds.length !== 0)
                      }
                      className="w-full mt-4 py-4 bg-white text-indigo-900 font-black uppercase tracking-widest rounded-xl hover:bg-indigo-50 hover:scale-[1.02] active:scale-100 transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? "Processing..." : `Pay ₹${fare.total_fare}`}
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400 text-sm italic relative z-10">
                    Select seats to see fare details.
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
                      PNR:{confirmedPNR}
                    </div>
                    <button
                      onClick={() => openTicketModal(confirmedPNR)}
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
      </PageLayout>
      {/* ================= PREMIUM PAYMENT MODAL ================= */}
      {paymentOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 border border-white/10 shadow-[0_0_80px_rgba(99,102,241,0.25)] overflow-hidden animate-in zoom-in duration-200">
            {/* Glow */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/30 blur-[100px] rounded-full"></div>

            {/* Header */}
            <div className="relative p-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black tracking-wide">
                  Complete Payment
                </h2>
                <p className="text-xs text-slate-400">
                  Secure • Encrypted • Fast
                </p>
              </div>

              <button
                onClick={() => {
                  setPaymentOpen(false);
                  setPaymentStage("idle");
                }}
                className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Amount */}
            <div className="relative p-6">
              <div className="bg-black/40 rounded-2xl p-4 flex justify-between items-center">
                <span className="text-slate-400 text-sm">Total Amount</span>
                <span className="text-3xl font-black text-indigo-400 font-mono">
                  ₹{fare?.total_fare}
                </span>
              </div>
            </div>

            {/* Methods */}
            <div className="px-6 grid grid-cols-3 gap-3">
              {[
                { id: "card", label: "Card" },
                { id: "upi", label: "UPI" },
                { id: "wallet", label: "Wallet" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id)}
                  className={`h-12 rounded-xl text-xs font-bold uppercase tracking-wider transition-all
              ${
                paymentMethod === m.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 scale-[1.03]"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Inputs */}
            <div className="px-6 mt-5 space-y-3">
              {paymentMethod === "card" && (
                <>
                  <input
                    placeholder="Card Number"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm"
                  />
                  <div className="flex gap-3">
                    <input
                      placeholder="MM / YY"
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm"
                    />
                    <input
                      placeholder="CVV"
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm"
                    />
                  </div>
                </>
              )}

              {paymentMethod === "upi" && (
                <input
                  placeholder="yourname@upi"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm"
                />
              )}

              {paymentMethod === "wallet" && (
                <div className="grid grid-cols-3 gap-3">
                  {["Paytm", "PhonePe", "GPay"].map((w) => (
                    <div
                      key={w}
                      className="h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sm"
                    >
                      {w}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Processing */}
            {paymentStage === "processing" && (
              <div className="flex flex-col items-center py-10">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-indigo-400 font-bold tracking-widest text-xs uppercase">
                  Authorizing Payment
                </p>
              </div>
            )}

            {/* Success */}
            {paymentStage === "success" && (
              <div className="flex flex-col items-center py-10">
                <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-3xl mb-3">
                  ✓
                </div>
                <p className="text-green-400 font-black tracking-widest uppercase text-sm">
                  Payment Approved
                </p>
              </div>
            )}

            {/* Pay Button */}
            {paymentStage === "idle" && (
              <div className="p-6">
                <button
                  onClick={() => {
                    setPaymentStage("processing");

                    setTimeout(async () => {
                      setPaymentStage("success");

                      setTimeout(async () => {
                        setPaymentOpen(false);
                        setPaymentStage("idle");
                        await confirmBooking();
                      }, 700);
                    }, 1800);
                  }}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 font-black tracking-widest uppercase shadow-lg shadow-indigo-600/40"
                >
                  Pay Securely
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {ticketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
            <button
              onClick={closeTicketModal}
              className="absolute top-4 right-4 text-white text-2xl"
            >
              ✕
            </button>

            <div className="p-6">
              {ticketLoading && (
                <div className="text-center text-white py-20">
                  Loading ticket...
                </div>
              )}

              {ticketError && (
                <div className="text-center text-red-400 py-10">
                  {ticketError}
                </div>
              )}

              {ticketResult && (
                <TicketCard
                  bookingDetails={ticketResult}
                  onRefresh={() =>
                    fetchPNRStatus(confirmedPNR).then((res) =>
                      setTicketResult(res.data),
                    )
                  }
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
