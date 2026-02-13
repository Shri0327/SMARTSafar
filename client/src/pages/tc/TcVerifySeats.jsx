import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import TcLayout from "../../components/layout/TcLayout";

import {
  fetchSeatsForVerification,
  markTcAbsent,
} from "../../api/ticketCollector.api";

export default function TcVerifySeats() {

  const [searchParams] = useSearchParams();
  const trainId = searchParams.get("trainId");
  const journeyDate = searchParams.get("journeyDate");

  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD SEATS ================= */

  useEffect(() => {

    if (!trainId || !journeyDate) {
      setLoading(false);
      return;
    }

    const loadSeats = async () => {
      try {
        const res = await fetchSeatsForVerification(
          trainId,
          journeyDate
        );
        setSeats(res.data);
      } catch (err) {
        console.error("Failed to load seats", err);
      } finally {
        setLoading(false);
      }
    };

    loadSeats();

  }, [trainId, journeyDate]);

  /* ================= ACTION ================= */

  const handleVerify = async (seatId) => {
    try {
      await markTcAbsent(seatId, journeyDate);
      setSeats(prev =>
        prev.filter(s => s.seat_id !== seatId)
      );
    } catch (err) {
      console.error("Failed to mark vacant", err);
    }
  };

  /* ================= UI ================= */

  if (loading) {
    return (
      <TcLayout title="Seats Pending Verification">
        <div className="text-center text-slate-300 mt-20">
          Loading seats...
        </div>
      </TcLayout>
    );
  }

  if (seats.length === 0) {
    return (
      <TcLayout title="Seats Pending Verification">
        <div className="text-center text-slate-400 mt-20">
          No seats pending verification.
        </div>
      </TcLayout>
    );
  }

  return (
    <TcLayout title="Seats Pending Verification">

      <div className="max-w-4xl mx-auto space-y-4">

        {seats.map((s) => (
          <div
            key={s.seat_id}
            className="flex justify-between items-center
              bg-white/10 border border-white/10
              p-4 rounded-xl"
          >

            <div className="text-white">
              Coach {s.coach_number} — Seat {s.seat_number}
            </div>

            <button
              onClick={() => handleVerify(s.seat_id)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700
                text-white rounded-lg transition-colors"
            >
              Mark Vacant
            </button>

          </div>
        ))}

      </div>

    </TcLayout>
  );
}
