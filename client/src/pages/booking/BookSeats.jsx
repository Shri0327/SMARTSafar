import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  fetchTrainClasses,
  fetchAvailableSeats,
  fetchFare,
} from "../../api/train.api";
import { checkoutBooking } from "../../api/booking.api";
import SeatIcon from "../../components/common/SeatIcon";

export default function BookSeats() {
  const [sp] = useSearchParams();

  const trainId = sp.get("trainId");
  const journeyDate = sp.get("journeyDate");
  const fromStationId = sp.get("fromStationId");
  const toStationId = sp.get("toStationId");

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

  useEffect(() => {
    if (!trainId) return;
    fetchTrainClasses(trainId).then((data) => {
      setClasses(data || []);
      setClassCode((data && data[0]) || "");
    });
  }, [trainId]);

  useEffect(() => {
    // rebuild passenger fields when count changes
    setPassengers((prev) => {
      const next = Array.from(
        { length: passengerCount },
        (_, i) => prev[i] ?? { name: "", age: "", gender: "M" },
      );
      return next;
    });

    setSelected(new Set());
    setFare(null); // ✅ fare depends on passenger count
    setConfirmedPNR(null);
  }, [passengerCount]);

  useEffect(() => {
    // ✅ fare depends on class as well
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
      setMsg(
        "Missing booking details. Please go back and select a train again.",
      );
      return;
    }

    setLoading(true);
    try {
      // ✅ 1) Fetch seats
      const seatData = await fetchAvailableSeats({
        trainId,
        journeyDate,
        fromStationId,
        toStationId,
        classCode,
      });
      setSeats(seatData || []);
      setSelected(new Set());

      // ✅ 2) Fetch fare
      const fareData = await fetchFare(trainId, {
        fromStationId,
        toStationId,
        classCode,
        passengers: passengerCount,
      });
      setFare(fareData);
    } catch (e) {
      setFare(null);
      setMsg(e?.response?.data?.message || "Failed to load seats/fare");
    } finally {
      setLoading(false);
    }
  };

  const confirmBooking = async () => {
    setMsg("");

    if (!fare) {
      setMsg("Please check availability to calculate fare first.");
      return;
    }

    if (selectedIds.length !== passengerCount) {
      setMsg(`Select exactly ${passengerCount} seats`);
      return;
    }

    if (passengers.some((p) => !p.name.trim())) {
      setMsg("Enter all passenger names");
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
        amount: Number(fare.total_fare ?? 0), // ✅ real fare
      });

      setConfirmedPNR(res?.data?.pnr);
      setMsg("✅ Booking confirmed!");
    } catch (e) {
      setMsg(
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e.message ||
        "Booking failed",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      {/* Header */}
      <div className="bg-slate-900 border-b border-white/10 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Book Seats</h1>
            <p className="text-xs text-white/50">
              Train #{trainId} • {journeyDate} • {fromStationId} → {toStationId}
            </p>
          </div>
          <div className="text-sm font-mono text-emerald-400">
            {selectedIds.length}/{passengerCount} Selected
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT COLUMN: Controls & Seat Map */}
        <div className="lg:col-span-2 space-y-6">

          {/* Controls Card */}
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-5 shadow-lg">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-[10px] uppercase font-bold text-white/50 mb-1">Class</label>
                <select
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value)}
                  className="w-full rounded bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:border-indigo-500 outline-none"
                >
                  {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-white/50 mb-1">Passengers</label>
                <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded px-2 py-1.5">
                  <button onClick={() => setPassengerCount(Math.max(1, passengerCount - 1))} className="text-slate-400 hover:text-white px-2 font-bold">-</button>
                  <span className="flex-1 text-center font-mono">{passengerCount}</span>
                  <button onClick={() => setPassengerCount(Math.min(6, passengerCount + 1))} className="text-slate-400 hover:text-white px-2 font-bold">+</button>
                </div>
              </div>
              <button
                onClick={loadSeats}
                disabled={loading}
                className="rounded bg-indigo-600 hover:bg-indigo-500 py-2 font-bold uppercase text-xs tracking-wider transition-all disabled:opacity-50"
              >
                {loading ? "Searching..." : "Show Seats"}
              </button>
            </div>
          </div>

          {/* SEAT MAP - COACH VIEW */}
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-lg lg:min-h-[500px] overflow-hidden">
            {!loading && seats.length === 0 && <div className="text-center text-white/30 py-10">Select details to view map</div>}
            {loading && <div className="text-center text-indigo-400 py-10 animate-pulse">Loading Coach Layout...</div>}

            {seats.length > 0 && (
              <div className="w-full overflow-x-auto">
                <div className="min-w-[300px] mx-auto">
                  {/* LEGEND */}
                  <div className="flex justify-center gap-6 mb-6 text-xs font-bold uppercase text-slate-400">
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-white border border-slate-300 rounded"></div> Available</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-slate-200 border border-slate-300 rounded"></div> Booked</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-500 border border-green-600 rounded"></div> Selected</div>
                  </div>

                  {/* COACH RENDERER */}
                  {(() => {
                    // Detect Type
                    const isCC = classCode.includes('CC') || classCode.includes('EC') || classCode.includes('2S');
                    // Group by Coach
                    const seatsByCoach = seats.reduce((acc, seat) => {
                      const c = seat.coach_number;
                      if (!acc[c]) acc[c] = [];
                      acc[c].push(seat);
                      return acc;
                    }, {});

                    return Object.keys(seatsByCoach).map(coachNum => {
                      const coachSeats = seatsByCoach[coachNum];

                      return (
                        <div key={coachNum} className="mb-12">
                          <div className="text-center text-slate-500 font-bold mb-2 uppercase tracking-widest text-sm">Coach {coachNum}</div>

                          {/* THE COACH CONTAINER - Light Theme */}
                          <div className="bg-slate-100 border-2 border-slate-300 rounded-3xl p-4 md:p-8 relative shadow-inner max-w-2xl mx-auto">

                            {/* Engine/Vestibule Indicator at Top */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-2 bg-slate-300 rounded-b-lg"></div>

                            {isCC ? (
                              // --- CHAIR CAR LAYOUT ---
                              <div className="space-y-4">
                                {/* Header Labels */}
                                <div className="grid grid-cols-7 gap-2 text-[9px] font-black uppercase text-slate-400 text-center mb-2">
                                  <div className="col-span-1 text-left pl-2">Window</div> {/* A */}
                                  <div className="col-span-1">Middle</div> {/* B */}
                                  <div className="col-span-1 text-right pr-2">Aisle</div>  {/* C */}
                                  <div className="col-span-1"></div> {/* AISLE GAP */}
                                  <div className="col-span-1 text-left pl-2">Aisle</div>  {/* D */}
                                  <div className="col-span-2 text-right pr-2">Window</div> {/* E */}
                                </div>

                                {Array.from({ length: Math.ceil(coachSeats.length / 5) }).map((_, i) => (
                                  <div key={i} className="grid grid-cols-7 gap-2 items-center">
                                    {/* Left: 3 Seats */}
                                    <div className="col-span-3 grid grid-cols-3 gap-1">
                                      {coachSeats.slice(i * 5, i * 5 + 3).map(s => (
                                        <SeatIcon key={s.seat_id} type="CHAIR"
                                          label={s.seat_number} subLabel={s.seat_type} status={selected.has(s.seat_id) ? 'SELECTED' : 'AVAILABLE'} onClick={() => toggleSeat(s.seat_id)}
                                        />
                                      ))}
                                    </div>
                                    {/* Gap */}
                                    <div className="col-span-1 flex justify-center items-center">
                                      <div className="text-[10px] font-mono text-slate-300 transform -rotate-90 opacity-20">{i % 2 === 0 ? 'AISLE' : ''}</div>
                                    </div>
                                    {/* Right: 2 Seats */}
                                    <div className="col-span-3 grid grid-cols-3 gap-1">
                                      <div className="col-span-2 grid grid-cols-2 gap-1">
                                        {coachSeats.slice(i * 5 + 3, i * 5 + 5).map(s => (
                                          <SeatIcon key={s.seat_id} type="CHAIR" className=""
                                            label={s.seat_number} subLabel={s.seat_type} status={selected.has(s.seat_id) ? 'SELECTED' : 'AVAILABLE'} onClick={() => toggleSeat(s.seat_id)}
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              // --- SLEEPER LAYOUT ---
                              <div className="flex flex-col gap-4 relative">
                                {Array.from({ length: Math.ceil(coachSeats.length / 8) }).map((_, i) => (
                                  <div key={i} className="flex gap-6 relative">

                                    {/* Explicit Row Labels for First Bay */}
                                    {i === 0 && (
                                      <div className="absolute -left-12 top-0 h-full flex flex-col justify-between py-2 text-[8px] font-black text-slate-400 text-right pr-2 ">
                                        <div className="h-12 flex items-center justify-end">UPPER</div>
                                        <div className="h-12 flex items-center justify-end">MIDDLE</div>
                                        <div className="h-12 flex items-center justify-end">LOWER</div>
                                      </div>
                                    )}

                                    {/* Main Compartment (Left) */}
                                    <div className="w-2/3 border border-slate-300 rounded bg-white p-2 shadow-sm">
                                      <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                                        {/* Render columns of berths. We want 3,2,1 (Top down) */}
                                        {[0, 3].map(offset => (
                                          <div key={offset} className="flex flex-col-reverse gap-2">
                                            {/* Reverse because slice gives 1,2,3 (LB,MB,UB). Flex-reverse makes 1(LB) bottom, 3(UB) top. */}
                                            {coachSeats.slice(i * 8 + offset, i * 8 + offset + 3).map(s => (
                                              <SeatIcon key={s.seat_id} type="BERTH"
                                                label={s.seat_number} subLabel={s.seat_type} status={selected.has(s.seat_id) ? 'SELECTED' : 'AVAILABLE'} onClick={() => toggleSeat(s.seat_id)}
                                              />
                                            ))}
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Aisle Gap */}
                                    <div className="w-8 flex items-center justify-center"></div>

                                    {/* Side Berths (Right) */}
                                    <div className="w-1/3 flex flex-col justify-between border border-slate-300 rounded bg-white p-2 shadow-sm">
                                      {coachSeats.slice(i * 8 + 6, i * 8 + 8).reverse().map(s => ( // Reverse so 8(SU) is Top, 7(SL) is Bot
                                        <SeatIcon key={s.seat_id} type="BERTH"
                                          label={s.seat_number} subLabel={s.seat_type} status={selected.has(s.seat_id) ? 'SELECTED' : 'AVAILABLE'} onClick={() => toggleSeat(s.seat_id)}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Summary */}
        <div className="md:col-span-1">
          <div className="sticky top-24 space-y-4">

            {/* Passenger Form */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-5 shadow-lg">
              <h3 className="text-sm font-bold uppercase text-white/50 mb-4">Passenger Details</h3>
              <div className="space-y-3">
                {passengers.map((p, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-sm text-white"
                      placeholder="Name"
                      value={p.name}
                      onChange={(e) => {
                        const v = e.target.value;
                        setPassengers(prev => prev.map((x, idx) => idx === i ? { ...x, name: v } : x))
                      }}
                    />
                    <input
                      className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-sm text-white"
                      placeholder="Age"
                      value={p.age}
                      onChange={(e) => {
                        const v = e.target.value;
                        setPassengers(prev => prev.map((x, idx) => idx === i ? { ...x, age: v } : x))
                      }}
                    />
                    <select
                      className="bg-slate-800 border border-slate-700 rounded px-1 py-1 text-sm text-white"
                      value={p.gender}
                      onChange={(e) => {
                        const v = e.target.value;
                        setPassengers(prev => prev.map((x, idx) => idx === i ? { ...x, gender: v } : x))
                      }}
                    >
                      <option value="M">M</option>
                      <option value="F">F</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Fare Summary */}
            <div className="bg-white text-slate-900 rounded-2xl p-5 shadow-2xl">
              <h3 className="text-sm font-bold uppercase text-slate-400 mb-4">Fare Summary</h3>

              {fare ? (
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span>Ticket Price (x{passengerCount})</span>
                    <span className="font-mono font-bold">₹{fare.fare_per_passenger * passengerCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax & Fees</span>
                    <span className="font-mono font-bold">₹0</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-lg font-black">
                    <span>Total</span>
                    <span>₹{fare.total_fare}</span>
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-400 text-sm py-4 italic">Select seats to calculate fare</div>
              )}

              <button
                onClick={confirmBooking}
                disabled={loading || !fare || selectedIds.length !== passengerCount}
                className="w-full py-3 bg-slate-900 text-white font-bold uppercase tracking-widest rounded-lg hover:bg-black transition-all disabled:opacity-50 shadow-xl"
              >
                {loading ? 'Processing...' : 'Pay & Book'}
              </button>

              {msg && <div className="mt-3 text-center text-xs text-red-600 font-bold">{msg}</div>}

              {confirmedPNR && (
                <div className="mt-4 bg-green-100 border border-green-300 rounded p-3 text-center">
                  <div className="text-green-800 font-bold text-xs uppercase">Booking Confirmed</div>
                  <div className="text-2xl font-black text-green-900 font-mono tracking-tighter my-1">{confirmedPNR}</div>
                  <button onClick={() => navigate(`/trains/pnr?pnr=${confirmedPNR}`)} className="text-xs underline text-green-700 font-bold">View Ticket</button>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
