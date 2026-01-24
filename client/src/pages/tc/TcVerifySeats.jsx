import { useEffect, useState } from "react";
import {
  fetchSeatsForVerification,
  markSeatVacant,
} from "../../api/ticketCollector.api";
import PageLayout from "../../components/layout/PageLayout";

export default function TcVerifySeats() {
  const params = new URLSearchParams(window.location.search);
  const trainId = params.get("trainId");
  const journeyDate = params.get("journeyDate");

  const [seats, setSeats] = useState([]);

  useEffect(() => {
    fetchSeatsForVerification(trainId, journeyDate).then(res =>
      setSeats(res.data)
    );
  }, []);

  const handleVerify = async (seatId) => {
    await markSeatVacant({
      seatId,
      stationId: null,
      journeyDate,
    });

    setSeats(seats.filter((s) => s.seat_id !== seatId));
  };

  return (
    <PageLayout title="Seats Pending Verification">
      <div className="max-w-4xl mx-auto space-y-4">
        {seats.map((s) => (
          <div
            key={s.seat_id}
            className="flex justify-between items-center bg-white p-4 rounded-xl"
          >
            <div>
              Coach {s.coach_number} – Seat {s.seat_number}
            </div>

            <button
              onClick={() => handleVerify(s.seat_id)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg"
            >
              Mark Vacant
            </button>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}
