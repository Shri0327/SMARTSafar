import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import TcLayout from "../../components/layout/TcLayout";
import { fetchTrainSeatsForTC } from "../../api/ticketCollector.api";

export default function TcTrainSeats() {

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
        const res = await fetchTrainSeatsForTC(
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

  /* ================= UI ================= */

  if (loading) {
    return (
      <TcLayout title="All Train Seats">
        <div className="text-center text-slate-300 mt-20">
          Loading seats...
        </div>
      </TcLayout>
    );
  }

  if (seats.length === 0) {
    return (
      <TcLayout title="All Train Seats">
        <div className="text-center text-slate-400 mt-20">
          No seats found.
        </div>
      </TcLayout>
    );
  }

  return (
    <TcLayout title="All Train Seats">

      <div className="max-w-6xl mx-auto
        grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">

        {seats.map((s) => (
          <div
            key={s.seat_id}
            className="p-4 rounded-xl
              bg-white/10 border border-white/10
              text-white"
          >
            <div className="font-bold">
              Coach {s.coach_number} — Seat {s.seat_number}
            </div>

            <div className="text-sm mt-1 text-slate-300">
              Status: {s.status}
            </div>
          </div>
        ))}

      </div>

    </TcLayout>
  );
}
