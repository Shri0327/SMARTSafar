import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";
import api from "../api";
import CountdownTimer from "../components/common/CountdownTimer";

export default function UserDashboard() {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadBookings();
    }, []);

    const loadBookings = async () => {
        try {
            const res = await api.get("/bookings/my-bookings");
            setBookings(res.data.data);
        } catch (err) {
            console.error("Failed to load bookings", err);
        } finally {
            setLoading(false);
        }
    };

    // Find next upcoming trip
    const upcomingTrip = bookings.find(b =>
        new Date(b.journey_date) > new Date() && b.status !== 'CANCELLED'
    );

    return (
        <PageLayout title="My Journeys">
            <div className="max-w-5xl mx-auto space-y-12">

                {/* HERO HERO HERO: NEXT TRIP */}
                {upcomingTrip && (
                    <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-indigo-500/30 shadow-[0_0_50px_rgba(79,70,229,0.15)] group">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>

                        <div className="relative z-10 p-8 md:p-12">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
                                <div className="space-y-4">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-widest">
                                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                                        Next Adventure
                                    </div>
                                    <h2 className="text-3xl md:text-4xl font-display font-bold text-white leading-tight">
                                        {upcomingTrip.train_name}
                                    </h2>
                                    <div className="flex items-center gap-4 text-slate-400 text-sm font-medium">
                                        <span className="flex items-center gap-2"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> {new Date(upcomingTrip.journey_date).toDateString()}</span>
                                        <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                                        <span className="font-mono text-white bg-slate-800 px-2 py-0.5 rounded border border-slate-700">{upcomingTrip.pnr}</span>
                                    </div>
                                </div>

                                <div className="w-full md:w-auto bg-slate-950/50 rounded-2xl p-6 border border-white/5 backdrop-blur-sm">
                                    <div className="text-[10px] uppercase font-bold text-slate-500 mb-2 text-center">Time to Boarding</div>
                                    <CountdownTimer targetDate={upcomingTrip.journey_date} />
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-white/5 flex gap-4">
                                <button
                                    onClick={() => navigate(`/trains/pnr?pnr=${upcomingTrip.pnr}`)}
                                    className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-indigo-900/20"
                                >
                                    View Ticket
                                </button>
                                <button className="flex-1 md:flex-none bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 px-6 rounded-xl transition-all border border-slate-700">
                                    Share Trip
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* RECENT BOOKINGS LIST */}
                <div>
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        Recent Activity
                    </h3>

                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-slate-900 rounded-xl animate-pulse"></div>)}
                        </div>
                    ) : bookings.length === 0 ? (
                        <div className="text-center py-20 bg-slate-900 rounded-3xl border border-white/5 border-dashed">
                            <div className="text-slate-500 mb-4">No bookings found</div>
                            <button onClick={() => navigate('/')} className="text-indigo-400 hover:text-indigo-300 font-bold text-sm">Book your first trip &rarr;</button>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {bookings.map((b) => (
                                <div key={b.ticket_id}
                                    onClick={() => navigate(`/trains/pnr?pnr=${b.pnr}`)}
                                    className="group bg-slate-900 border border-white/5 hover:border-indigo-500/30 hover:bg-slate-800/80 p-5 rounded-2xl transition-all cursor-pointer flex flex-col md:flex-row items-center justify-between gap-4"
                                >
                                    <div className="flex items-center gap-4 w-full md:w-auto">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${b.status === 'CANCELLED' ? 'bg-red-500/10 text-red-500' : 'bg-indigo-500/10 text-indigo-400'}`}>
                                            {b.train_number.slice(0, 2)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-white group-hover:text-indigo-300 transition-colors">{b.train_name}</div>
                                            <div className="text-xs text-slate-500 font-mono mt-0.5">{b.train_number} • {new Date(b.booking_time).toLocaleDateString()}</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end">
                                        <div className="text-right">
                                            <div className="text-xs text-slate-500 uppercase font-bold">Journey</div>
                                            <div className="text-sm text-slate-300 font-medium">{new Date(b.journey_date).toLocaleDateString()}</div>
                                        </div>
                                        <div className="text-right hidden sm:block">
                                            <div className="text-xs text-slate-500 uppercase font-bold">Route</div>
                                            <div className="text-sm text-slate-300 font-medium">{b.from_station || '---'} &rarr; {b.to_station || '---'}</div>
                                        </div>

                                        <div>
                                            {b.status === 'CANCELLED' ? (
                                                <span className="px-3 py-1 bg-red-500/10 text-red-500 border border-red-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider">Cancelled</span>
                                            ) : (
                                                <span className="px-3 py-1 bg-green-500/10 text-green-500 border border-green-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider">Confirmed</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </PageLayout>
    );
}
