import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  fetchTrainClasses,
  fetchAvailableSeats,
  fetchFare,
} from "../../api/train.api";
import { checkoutBooking } from "../../api/booking.api";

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
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-2">Book Seats</h1>
        <p className="text-white/70 mb-6">
          Train #{trainId} • {journeyDate} • {fromStationId} → {toStationId}
        </p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-sm text-white/70 mb-1">Class</label>
              <select
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2"
              >
                {classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-1">
                Passengers
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={passengerCount}
                onChange={(e) => setPassengerCount(Number(e.target.value))}
                className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2"
              />
            </div>

            <button
              onClick={loadSeats}
              disabled={loading}
              className="rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2 font-semibold disabled:opacity-60"
            >
              {loading ? "Loading..." : "Check Availability"}
            </button>
          </div>

          {/* ✅ Fare display */}
          {fare && (
            <div className="mt-4 text-sm text-white/80">
              Distance:{" "}
              <span className="font-semibold">{fare.distance_km}</span> km •
              Fare/Passenger: ₹
              <span className="font-semibold">{fare.fare_per_passenger}</span> •
              Total: ₹<span className="font-semibold">{fare.total_fare}</span>
            </div>
          )}
        </div>

        {/* Passenger details */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6">
          <h2 className="text-lg font-semibold mb-3">Passenger Details</h2>
          <div className="grid gap-3">
            {passengers.map((p, i) => (
              <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  placeholder={`Passenger ${i + 1} Name`}
                  value={p.name}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPassengers((prev) =>
                      prev.map((x, idx) => (idx === i ? { ...x, name: v } : x)),
                    );
                  }}
                  className="rounded-xl bg-black/30 border border-white/10 px-3 py-2"
                />
                <input
                  placeholder="Age"
                  value={p.age}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPassengers((prev) =>
                      prev.map((x, idx) => (idx === i ? { ...x, age: v } : x)),
                    );
                  }}
                  className="rounded-xl bg-black/30 border border-white/10 px-3 py-2"
                />
                <select
                  value={p.gender}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPassengers((prev) =>
                      prev.map((x, idx) =>
                        idx === i ? { ...x, gender: v } : x,
                      ),
                    );
                  }}
                  className="rounded-xl bg-black/30 border border-white/10 px-3 py-2"
                >
                  <option value="M">M</option>
                  <option value="F">F</option>
                  <option value="O">O</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Seats grid */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <h2 className="text-lg font-semibold mb-3">
            Available Seats ({seats.length})
          </h2>

          <div className="grid grid-cols-6 md:grid-cols-10 gap-2">
            {seats.map((s) => {
              const isSelected = selected.has(s.seat_id);
              return (
                <button
                  key={s.seat_id}
                  onClick={() => toggleSeat(s.seat_id)}
                  className={`rounded-lg px-2 py-2 text-sm border transition ${
                    isSelected
                      ? "bg-emerald-500/20 border-emerald-400"
                      : "bg-black/20 border-white/10 hover:border-white/30"
                  }`}
                  title={`${s.coach_number}-${s.seat_number}`}
                >
                  <div className="font-semibold">{s.seat_number}</div>
                  <div className="text-[10px] text-white/60">
                    {s.coach_number}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="text-white/70 text-sm">
              Selected: {selectedIds.length}/{passengerCount}
            </div>

            <button
              onClick={confirmBooking}
              disabled={loading || selectedIds.length !== passengerCount}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2 font-semibold disabled:opacity-60"
            >
              {loading ? "Processing..." : "Pay & Confirm"}
            </button>
          </div>

          {msg && <div className="mt-4 text-sm">{msg}</div>}

          {confirmedPNR && (
            <div className="mt-4 text-center">
              <button
                onClick={() => navigate(`/trains/pnr?pnr=${confirmedPNR}`)}
                className="text-violet-400 underline hover:text-violet-300 font-mono text-lg"
              >
                View PNR: {confirmedPNR}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
