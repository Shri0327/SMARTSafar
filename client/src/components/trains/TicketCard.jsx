import React from 'react';
import { fetchPNRStatus, cancelBookingByPNR, reportMissedTrain } from "../../api/booking.api";

const TicketCard = ({ bookingDetails, onRefresh }) => {
    const [loading, setLoading] = React.useState(false);
    const [info, setInfo] = React.useState("");
    const [err, setErr] = React.useState("");

    if (!bookingDetails) return null;
    const { ticket, passengers } = bookingDetails;

    const canCancel = ticket.status === "BOOKED";

    const handleCancel = async () => {
        setErr("");
        setInfo("");

        if (!window.confirm("Cancel this ticket? Refund will be initiated as per policy.")) return;

        setLoading(true);
        try {
            const res = await cancelBookingByPNR(ticket.pnr);
            const refund = res?.data?.totalRefund ?? 0;
            setInfo(res?.data?.alreadyCancelled ? "Ticket was already cancelled." : `✅ Cancelled. Refund initiated: ₹${refund}`);
            if (onRefresh) onRefresh();
        } catch (e) {
            setErr(e?.response?.data?.message || "Cancel failed");
        } finally {
            setLoading(false);
        }
    };

    const handleMissed = async () => {
        setErr("");
        setInfo("");

        if (!window.confirm("Mark this train as MISSED? You will receive a 50% refund as per TDR policy.")) return;

        setLoading(true);
        try {
            const res = await reportMissedTrain(ticket.pnr);
            const refund = res?.refundAmount ?? 0;
            setInfo(`✅ Reported as Missed. Refund initiated: ₹${refund}`);
            if (onRefresh) onRefresh();
        } catch (e) {
            setErr(e?.response?.data?.message || "Failed to report missed train");
        } finally {
            setLoading(false);
        }
    };

    // Safe checks for arrays since p.name uses .includes often
    const getSeatStatusClass = (status) => (status || '').includes('CNF') ? 'text-green-600' : 'text-orange-500';

    const getDepartureDate = () => {
        if (!ticket.journey_date) return null;
        const d = new Date(ticket.journey_date);
        // If departure time exists (e.g. "10:00:00"), add it
        if (ticket.departure_time) {
            const [hours, minutes] = ticket.departure_time.split(':');
            d.setHours(hours, minutes, 0, 0);
        }
        return d;
    };

    const departureDate = getDepartureDate();
    const hasStarted = departureDate && new Date() > departureDate;

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in-up hover:shadow-md transition-all">
            {/* Header: Train Info & PNR */}
            <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-xl font-bold text-slate-800">{ticket.train_name}</h3>
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-600 rounded text-xs font-bold">{ticket.train_number}</span>
                    </div>
                    <div className="text-sm font-mono text-slate-500">PNR: {ticket.pnr}</div>
                </div>

                <div className={`px-4 py-1.5 rounded-full text-sm font-bold border ${ticket.status === 'BOOKED' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                    {ticket.status}
                </div>
            </div>

            <div className="p-8">
                {/* Route Info */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-10">
                    <div className="text-center md:text-left">
                        <div className="text-xs font-bold text-slate-400 uppercase mb-1">From</div>
                        <div className="text-xl font-bold text-slate-800">{passengers[0]?.from_station}</div>
                        <div className="text-sm text-slate-500">{new Date(ticket.journey_date).toDateString()}</div>
                        {ticket.departure_time && <div className="text-xs font-bold text-brand-600 mt-1">Departs: {ticket.departure_time}</div>}
                    </div>

                    <div className="flex-1 w-full md:w-auto flex items-center justify-center gap-4">
                        <div className="h-[2px] w-12 bg-slate-200"></div>
                        <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center text-sm">
                            ➜
                        </div>
                        <div className="h-[2px] w-12 bg-slate-200"></div>
                    </div>

                    <div className="text-center md:text-right">
                        <div className="text-xs font-bold text-slate-400 uppercase mb-1">To</div>
                        <div className="text-xl font-bold text-slate-800">{passengers[0]?.to_station}</div>
                        <div className="text-sm text-slate-500">{ticket.class_code} Class</div>
                    </div>
                </div>

                {/* Passenger List */}
                <div>
                    <h4 className="text-sm font-bold text-slate-400 uppercase mb-4 tracking-wider">Passenger Details</h4>
                    <div className="space-y-3">
                        {passengers.map((p, i) => (
                            <div key={i} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-slate-400 font-bold text-sm shadow-sm">{i + 1}</div>
                                    <div>
                                        <div className="font-bold text-slate-800">{p.name}</div>
                                        <div className="text-xs text-slate-500">{p.age} yrs, {p.gender}</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className={`font-mono font-bold ${getSeatStatusClass(p.seat_status)}`}>
                                        {p.seat_status}
                                    </div>
                                    {p.coach_number && (
                                        <div className="text-xs font-bold text-slate-600">
                                            {p.coach_number}-{p.seat_number}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions / Footer */}
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex-1">
                        {info && <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">{info}</span>}
                        {err && <span className="text-xs font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg">{err}</span>}
                    </div>

                    <div className="flex gap-3">
                        {canCancel && (
                            <>
                                {!hasStarted && (
                                    <button onClick={handleCancel} disabled={loading} className="text-sm font-bold text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors">
                                        Cancel Ticket
                                    </button>
                                )}
                                {hasStarted && (
                                    <button onClick={handleMissed} disabled={loading} className="text-sm font-bold text-orange-600 hover:bg-orange-50 px-4 py-2 rounded-lg transition-colors">
                                        Report Missed
                                    </button>
                                )}
                            </>
                        )}
                        {/* Download PDF removed as per request */}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TicketCard;
