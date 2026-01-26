import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../api";
import PageLayout from "../../components/layout/PageLayout";

export default function TcVerifyCoach() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const coachId = searchParams.get("coachId");
    const coachNumber = searchParams.get("coachNumber");
    const trainQuery = searchParams.get("trainQuery");
    const journeyDate = searchParams.get("journeyDate");

    const [seats, setSeats] = useState([]);
    const [loading, setLoading] = useState(true);

    // Load Seats
    useEffect(() => {
        if (!coachId) return;

        api.get(`/ticket-collectors/coaches/${coachId}/seats`, {
            params: { journeyDate }
        })
            .then(res => setSeats(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [coachId, journeyDate]);

    // Actions
    const handleVerify = async (seatId) => {
        // Optimistic Update
        setSeats(prev => prev.map(s =>
            s.seat_id === seatId ? { ...s, status: 'BOARDED' } : s
        ));

        try {
            await api.post("/ticket-collectors/verify-passenger", {
                seatId,
                journeyDate
            });
        } catch (err) {
            console.error(err);
            // Revert if failed
            setSeats(prev => prev.map(s =>
                s.seat_id === seatId ? { ...s, status: 'NOT_BOARDED' } : s
            ));
        }
    };

    const handleVacant = async (seatId) => {
        if (!window.confirm("Mark this seat as VACANT? This will make it available for booking.")) return;

        setSeats(prev => prev.map(s =>
            s.seat_id === seatId ? { ...s, status: 'VACANT' } : s
        ));

        try {
            await api.post("/ticket-collectors/vacant-seat", {
                seatId,
                journeyDate,
                stationId: null // Optional: user context station
            });
        } catch (err) {
            console.error(err);
            setSeats(prev => prev.map(s =>
                s.seat_id === seatId ? { ...s, status: 'NOT_BOARDED' } : s
            ));
        }
    };

    return (
        <PageLayout title={`${coachNumber} – Seats`}>
            <div className="max-w-4xl mx-auto p-4">
                {/* Navigation Back */}
                <button
                    onClick={() => navigate(-1)}
                    className="mb-6 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600"
                >
                    ← Back to Coaches
                </button>

                {loading ? (
                    <div className="text-white text-center">Loading seats...</div>
                ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                        {seats.map((seat) => {
                            let bgClass = "bg-slate-800 border-slate-600";
                            if (seat.status === 'BOARDED') bgClass = "bg-green-600 border-green-400";
                            if (seat.status === 'VACANT' || seat.status === 'VACANT_VERIFIED') bgClass = "bg-red-900/50 border-red-500 opacity-50";

                            return (
                                <div
                                    key={seat.seat_id}
                                    className={`relative p-3 rounded-xl border ${bgClass} transition-all flex flex-col items-center aspect-square justify-center`}
                                >
                                    <span className="text-sm text-slate-400 font-medium">{seat.seat_type}</span>
                                    <span className="text-2xl font-bold text-white">{seat.seat_number}</span>

                                    {/* Actions Overlay */}
                                    <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-sm rounded-xl flex flex-col justify-center items-center gap-2 p-1">
                                        {seat.status !== 'BOARDED' && (
                                            <button
                                                onClick={() => handleVerify(seat.seat_id)}
                                                className="w-full py-1 bg-green-500 text-white text-xs rounded font-bold"
                                            >
                                                CHECK-IN
                                            </button>
                                        )}
                                        {seat.status !== 'VACANT_VERIFIED' && (
                                            <button
                                                onClick={() => handleVacant(seat.seat_id)}
                                                className="w-full py-1 bg-red-500 text-white text-xs rounded font-bold"
                                            >
                                                ABSENT
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </PageLayout>
    );
}
