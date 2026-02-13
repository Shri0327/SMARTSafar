import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../api";
import TcLayout from "../../components/layout/TcLayout";
import TcTrainVisualizer from "../../components/tc/TcTrainVisualizer";

export default function TcVerifyCoach() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const coachId = searchParams.get("coachId");
    const coachNumber = searchParams.get("coachNumber");
    const trainQuery = searchParams.get("trainQuery");
    const journeyDate = searchParams.get("journeyDate");

    const [seats, setSeats] = useState([]);
    const [coaches, setCoaches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSeat, setSelectedSeat] = useState(null);

    // Allocation Form State
    const [allocateForm, setAllocateForm] = useState({ name: "", age: "", gender: "M" });
    const [isAllocating, setIsAllocating] = useState(false);


    const loadSeats = async (coachIdParam = coachId) => {
        if (!coachIdParam) return;
        try {
            setLoading(true);
            const res = await api.get(`/ticket-collectors/coaches/${coachIdParam}/seats`, { params: { journeyDate } });
            setSeats(res.data);
        } catch (err) {
            console.error("Failed to reload seats:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!trainQuery) {
            console.error("Missing trainQuery:", { trainQuery, journeyDate });
            return;
        }

        const fetchCoaches = async () => {
            try {
                console.log("Fetching coaches for:", { trainQuery, journeyDate });
                const res = await api.get("/ticket-collectors/coaches", { params: { trainQuery, journeyDate } });
                console.log("Coaches loaded:", res.data.coaches.length);
                setCoaches(res.data.coaches);

                // Auto-select first coach if none selected
                if (!coachId && res.data.coaches.length > 0) {
                    navigate(`/tc/verify-coach?coachId=${res.data.coaches[0].coach_id}&coachNumber=${res.data.coaches[0].coach_number}&trainQuery=${trainQuery}&journeyDate=${journeyDate}`, { replace: true });
                }
            } catch (err) {
                console.error("Failed to load coaches:", err);
            }
        };



        fetchCoaches();
        loadSeats();
    }, [coachId, journeyDate, trainQuery]);

    const handleSeatClick = (seat) => {
        // Reset allocate form on click
        setAllocateForm({ name: "", age: "", gender: "M" });
        setIsAllocating(false);
        setSelectedSeat(seat);
    };

    const handleVerify = async () => {
        if (!selectedSeat) return;
        try {
            await api.post("/ticket-collectors/verify-passenger", { seatId: selectedSeat.seat_id, journeyDate });
            updateSeatStatus(selectedSeat.seat_id, 'BOARDED');
        } catch (err) { console.error(err); }
    };

    const handleAbsent = async () => {
        if (!confirm("Confirm marking passenger ABSENT?")) return;
        try {
            await api.post("/ticket-collectors/mark-absent", { seatId: selectedSeat.seat_id, journeyDate });
            updateSeatStatus(selectedSeat.seat_id, 'VACANT_VERIFIED');
            setSelectedSeat(null);
        } catch (err) { console.error(err); }
    };

    const handleAllocate = async (e) => {
        e.preventDefault();
        try {
            await api.post("/ticket-collectors/allocate-seat", {
                seatId: selectedSeat.seat_id,
                journeyDate,
                passengerDetails: allocateForm
            });
            updateSeatStatus(selectedSeat.seat_id, 'ALLOCATED');
            setSelectedSeat(null);
        } catch (err) { console.error(err); }
    };

    const updateSeatStatus = (id, status) => {
        setSeats(prev => prev.map(s => s.seat_id === id ? { ...s, status } : s));
        if (selectedSeat && selectedSeat.seat_id === id) {
            setSelectedSeat(prev => ({ ...prev, status }));
        }
    };

    const SeatItem = ({ seat, onClick }) => {
        let bgClass = "bg-slate-800 border-slate-700 text-slate-400"; // UNBOOKED default
        let showStatus = "UNBOOKED";
        let iconColor = "text-slate-600";

        if (seat.status === 'BOOKED' || seat.status === 'NOT_BOARDED') {
            bgClass = "bg-yellow-900/30 border-yellow-600 text-yellow-500 hover:bg-yellow-900/50";
            showStatus = "BOOKED";
            iconColor = "text-yellow-600";
        }
        if (seat.status === 'BOARDED') {
            bgClass = "bg-green-900/30 border-green-600 text-green-500 hover:bg-green-900/50";
            showStatus = "BOARDED";
            iconColor = "text-green-600";
        }
        if (seat.status === 'VACANT_VERIFIED') {
            bgClass = "bg-red-900/20 border-red-800 text-red-500 border-dashed";
            showStatus = "ABSENT";
            iconColor = "text-red-800";
        }
        if (seat.status === 'ALLOCATED') {
            bgClass = "bg-indigo-900/30 border-indigo-500 text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.15)]";
            showStatus = "ALLOCATED";
            iconColor = "text-indigo-500";
        }
        if (seat.status === 'MISSED_REPORTED') {
            bgClass = "bg-orange-900/30 border-orange-500 text-orange-500 animate-pulse shadow-[0_0_10px_rgba(249,115,22,0.4)]";
            showStatus = "MISSED";
            iconColor = "text-orange-500";
        }

        return (
            <div
                onClick={() => onClick(seat)}
                className={`
                relative h-20 rounded-lg border-2 ${bgClass} 
                transition-all duration-200 cursor-pointer 
                flex flex-col items-center justify-center gap-1
                hover:scale-105 active:scale-95
            `}
            >
                <span className="text-xl font-black tracking-tighter z-10">{seat.seat_number}</span>
                <div className="absolute top-1 right-2 text-[8px] font-bold opacity-50">{seat.seat_type || ''}</div>
                <div className="text-[8px] font-bold uppercase tracking-widest opacity-80 z-10">{showStatus}</div>
            </div>
        );
    };

    return (
        <TcLayout title={coachNumber ? `${coachNumber} – Seats` : "Verifying Coach..."}>
            <TcTrainVisualizer
                coaches={coaches}
                selectedCoachId={coachId}
                onCoachClick={(c) => navigate(`/tc/verify-coach?coachId=${c.coach_id}&coachNumber=${c.coach_number}&trainQuery=${trainQuery}&journeyDate=${journeyDate}`)}
            />

            <div className="max-w-4xl mx-auto p-4 pb-20">
                <button
                    onClick={() => navigate(`/tc/coaches?trainQuery=${trainQuery}&journeyDate=${journeyDate}`)}
                    className="mb-6 px-4 py-2 bg-slate-800 text-slate-300 border border-slate-700 rounded lg hover:bg-slate-700 flex items-center gap-2 text-sm uppercase font-bold tracking-wider"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    Back to Roster
                </button>

                {loading ? (
                    <div className="text-white text-center">Loading seats...</div>
                ) : (
                    <div className="flex justify-center">
                        {/* Dynamic Layout Rendering */}
                        <div className="flex flex-col gap-6 w-full max-w-3xl">
                            {/* Divide seats into blocks based on Seat Type or Numbering */}
                            {(() => {
                                // Simple logic to detect class type from coachNumber
                                // In real app, we should get class from API, but we can infer or pass it.
                                // Assuming standard numbering: 1-72 (SL/3A), 1-78 (CC/2S)
                                const isCC = seats.length >= 70 && seats[0].seat_type && (seats[0].seat_type.includes('WS') || seats[0].seat_type.includes('AS'));
                                const isSleeper = !isCC;

                                if (isSleeper) {
                                    // Group into Bays of 8 (6 Main + 2 Side)
                                    const bays = [];
                                    for (let i = 0; i < seats.length; i += 8) {
                                        bays.push(seats.slice(i, i + 8));
                                    }

                                    return bays.map((bay, bayIdx) => (
                                        <div key={bayIdx} className="bg-slate-900/50 p-4 border border-slate-800 rounded-lg relative">
                                            <div className="absolute -top-3 left-4 bg-slate-950 px-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                                Bay {bayIdx + 1}
                                            </div>
                                            <div className="grid grid-cols-4 gap-4">
                                                {/* Left Side: 3x2? No, Main Bay usually 3 berths vertically x 2 sides facing each other */}
                                                {/* For simple verification UI, we just show Left (Main) and Right (Side) Columns */}
                                                <div className="col-span-3 grid grid-cols-3 gap-2 border-r border-slate-800 pr-4">
                                                    {/* Main Berths (1-6) */}
                                                    {bay.slice(0, 6).map(seat => (
                                                        <SeatItem key={seat.seat_id} seat={seat} onClick={handleSeatClick} />
                                                    ))}
                                                </div>
                                                <div className="col-span-1 flex flex-col justify-between pl-2">
                                                    {/* Side Berths (7-8) */}
                                                    {bay.slice(6, 8).map(seat => (
                                                        <SeatItem key={seat.seat_id} seat={seat} onClick={handleSeatClick} />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ));
                                } else {
                                    // Chair Car Layout (2x3 or 3x2)
                                    // Row of 5 seats
                                    const rows = [];
                                    for (let i = 0; i < seats.length; i += 5) {
                                        rows.push(seats.slice(i, i + 5));
                                    }

                                    return rows.map((row, rowIdx) => (
                                        <div key={rowIdx} className="grid grid-cols-6 gap-3 mb-2">
                                            {/* Left: 2 or 3 seats */}
                                            <div className="col-span-3 grid grid-cols-3 gap-2">
                                                {row.slice(0, 3).map(seat => (
                                                    <SeatItem key={seat.seat_id} seat={seat} onClick={handleSeatClick} />
                                                ))}
                                            </div>
                                            {/* Aisle Gap represented by col gap or explicit div */}

                                            {/* Right: Remaining seats */}
                                            <div className="col-span-3 grid grid-cols-2 gap-2 justify-end">
                                                {row.slice(3, 5).map(seat => (
                                                    <SeatItem key={seat.seat_id} seat={seat} onClick={handleSeatClick} />
                                                ))}
                                            </div>
                                        </div>
                                    ));
                                }
                            })()}
                        </div>
                    </div>
                )}

                {/* --- DARK OPS SEAT MODAL --- */}
                {selectedSeat && (
                    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm"
                        onClick={() => setSelectedSeat(null)}>
                        <div className="bg-slate-900 border border-slate-700 rounded-t-2xl md:rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-5 relative"
                            onClick={e => e.stopPropagation()}>

                            {/* HEADER */}
                            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                                <div>
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Passenger Manifest</h3>
                                    <h2 className="text-xl font-bold text-white leading-tight font-mono">
                                        SEAT {selectedSeat.seat_number}
                                    </h2>
                                </div>
                                <div className="text-right">
                                    <div className="text-right">
                                        <a
                                            href={selectedSeat.pnr ? `/trains/pnr?pnrNumber=${selectedSeat.pnr}` : '#'}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-slate-800 px-3 py-1 rounded text-xs font-mono text-indigo-400 border border-slate-700 hover:text-white hover:border-indigo-500 transition-colors flex items-center gap-1"
                                        >
                                            {selectedSeat.pnr || 'NO PNR'}
                                            {selectedSeat.pnr && (
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                            )}
                                        </a>
                                    </div>
                                </div>
                            </div>

                            {/* CONTENT */}
                            {!isAllocating ? (
                                <>
                                    {/* Only show manifest if passenger exists, else show Vacant */}
                                    {selectedSeat.passenger_name ? (
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="col-span-2 bg-slate-800/50 p-3 rounded border border-slate-700">
                                                <div className="text-[10px] text-slate-500 uppercase font-bold">Name</div>
                                                <div className="text-lg font-bold text-slate-200">{selectedSeat.passenger_name}</div>
                                            </div>
                                            <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                                                <div className="text-[10px] text-slate-500 uppercase font-bold">Age / Gender</div>
                                                <div className="text-base font-bold text-slate-200">{selectedSeat.age ? `${selectedSeat.age} / ${selectedSeat.gender}` : '-'}</div>
                                            </div>
                                            <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                                                <div className="text-[10px] text-slate-500 uppercase font-bold">Status</div>
                                                <div className={`text-base font-bold uppercase ${selectedSeat.status === 'BOARDED' ? 'text-green-500' :
                                                    selectedSeat.status === 'ALLOCATED' ? 'text-indigo-400' :
                                                        selectedSeat.status === 'ALLOCATED' ? 'text-indigo-400' :
                                                            selectedSeat.status === 'VACANT_VERIFIED' ? 'text-red-500' :
                                                                selectedSeat.status === 'MISSED_REPORTED' ? 'text-orange-500' :
                                                                    'text-yellow-500'
                                                    }`}>
                                                    {selectedSeat.status}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-6">
                                            <div className="text-slate-500 text-sm font-bold uppercase tracking-widest">Seat Vacant</div>
                                            <div className="text-slate-600 text-xs mt-1">No passenger assigned</div>
                                        </div>
                                    )}

                                    {/* ACTIONS */}
                                    <div className="grid grid-cols-2 gap-3 pt-2">
                                        {/* Verify Action */}
                                        {(selectedSeat.status === 'BOOKED' || selectedSeat.status === 'ALLOCATED') && (
                                            <button
                                                onClick={handleVerify}
                                                className="col-span-2 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded shadow-lg shadow-green-900/20 uppercase text-xs tracking-widest transition-all"
                                            >
                                                Verify Passenger
                                            </button>
                                        )}

                                        {/* Mark Absent / Confirm Missed Action */}
                                        {(selectedSeat.status === 'BOOKED' || selectedSeat.status === 'BOARDED' || selectedSeat.status === 'MISSED_REPORTED') && (
                                            <button
                                                onClick={handleAbsent}
                                                className={`col-span-2 py-3 font-bold rounded uppercase text-xs tracking-widest transition-all
                                                    ${selectedSeat.status === 'MISSED_REPORTED'
                                                        ? 'bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-900/20'
                                                        : 'bg-slate-800 hover:bg-red-900/30 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-800'
                                                    }
                                                `}
                                            >
                                                {selectedSeat.status === 'MISSED_REPORTED' ? 'Confirm Vacancy' : 'Mark Absent'}
                                            </button>
                                        )}

                                        {/* Allocate Action (Only if empty/verified empty) */}
                                        {(selectedSeat.status === 'AVAILABLE' || selectedSeat.status === 'VACANT_VERIFIED') && (
                                            <button
                                                onClick={() => setIsAllocating(true)}
                                                className="col-span-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded shadow-lg shadow-indigo-900/20 uppercase text-xs tracking-widest transition-all"
                                            >
                                                Allocate Seat
                                            </button>
                                        )}
                                    </div>
                                </>
                            ) : (
                                /* ALLOCATION FORM */
                                <form onSubmit={handleAllocate} className="space-y-4">
                                    <div className="bg-indigo-900/20 p-3 rounded border border-indigo-500/30 mb-4">
                                        <h4 className="text-indigo-300 text-xs font-bold uppercase text-center">New Passenger Allocation</h4>
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-slate-400 uppercase font-bold">Passenger Name</label>
                                        <input
                                            type="text" required
                                            className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-indigo-500 focus:outline-none"
                                            value={allocateForm.name}
                                            onChange={e => setAllocateForm({ ...allocateForm, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-[10px] text-slate-400 uppercase font-bold">Age</label>
                                            <input
                                                type="number" required
                                                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-indigo-500 focus:outline-none"
                                                value={allocateForm.age}
                                                onChange={e => setAllocateForm({ ...allocateForm, age: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-slate-400 uppercase font-bold">Gender</label>
                                            <select
                                                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-indigo-500 focus:outline-none"
                                                value={allocateForm.gender}
                                                onChange={e => setAllocateForm({ ...allocateForm, gender: e.target.value })}
                                            >
                                                <option value="M">Male</option>
                                                <option value="F">Female</option>
                                                <option value="O">Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Penalty / Extra Charge Input */}
                                    <div>
                                        <label className="text-[10px] text-yellow-500 uppercase font-bold">Fine / Extra Charge (₹)</label>
                                        <input
                                            type="number" min="0"
                                            className="w-full bg-slate-800 border border-yellow-700/50 rounded p-2 text-yellow-400 focus:border-yellow-500 focus:outline-none font-mono"
                                            placeholder="0"
                                            value={allocateForm.penalty || ""}
                                            onChange={e => setAllocateForm({ ...allocateForm, penalty: e.target.value })}
                                        />
                                        <div className="text-[9px] text-slate-500 mt-1">* This amount will be added to the base fare</div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsAllocating(false)}
                                            className="py-3 bg-slate-800 text-slate-400 font-bold rounded uppercase text-xs tracking-widest hover:bg-slate-700"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="py-3 bg-indigo-600 text-white font-bold rounded uppercase text-xs tracking-widest hover:bg-indigo-500 shadow-lg shadow-indigo-900/20"
                                        >
                                            Confirm & Board
                                        </button>
                                    </div>
                                </form>
                            )}

                        </div>
                    </div>
                )}
            </div>
        </TcLayout>
    );
}
