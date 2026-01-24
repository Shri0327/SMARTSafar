import { useEffect, useState } from "react";
import { fetchTrainSeatsForTC } from "../../api/ticketCollector.api";
import PageLayout from "../../components/layout/PageLayout";

export default function TcTrainSeats() {
  const params = new URLSearchParams(window.location.search);
  const trainId = params.get("trainId");
  const journeyDate = params.get("journeyDate");

  const [seats, setSeats] = useState([]);

  useEffect(() => {
    fetchTrainSeatsForTC(trainId, journeyDate).then(res =>
      setSeats(res.data)
    );
  }, []);

  return (
    <PageLayout title="All Train Seats">
      <div className="max-w-6xl mx-auto grid grid-cols-4 gap-4">
        {seats.map((s) => (
          <div
            key={s.seat_id}
            className="p-4 rounded-xl bg-white text-slate-800"
          >
            <div className="font-bold">
              Coach {s.coach_number} – Seat {s.seat_number}
            </div>
            <div className="text-sm mt-1">{s.status}</div>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}
