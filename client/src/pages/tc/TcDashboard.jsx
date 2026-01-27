import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../../components/layout/PageLayout";

export default function TcDashboard() {
    const navigate = useNavigate();
    const tcName = "Satwik";
    const employeeId = "TTE-8821";
    const zone = "NR (Northern Railway)";

    const [alertMsg, setAlertMsg] = useState(null); // State for popup

    const assignments = [
        { no: "12951", name: "Rajdhani Express", from: "New Delhi", to: "Mumbai Central", dep: "16:30", arr: "08:35", status: "ON DUTY", pnr_count: 842, coach_count: 18, chart_status: "PREPARED" },
        { no: "12002", name: "Shatabdi Express", from: "New Delhi", to: "Bhopal", dep: "06:00", arr: "14:30", status: "UPCOMING", pnr_count: 410, coach_count: 12, chart_status: "NOT PREPARED" },
    ];

    const handleAccess = (train) => {
        if (train.chart_status !== 'PREPARED') {
            setAlertMsg(`Chart for ${train.name} (${train.no}) is NOT PREPARED yet.`);
            return;
        }
        const today = new Date().toISOString().split('T')[0];
        navigate(`/tc/verify-coach?trainQuery=${train.no}&journeyDate=${today}`);
    };

    return (
        <PageLayout title="Duty Roster">
            <div className="max-w-7xl mx-auto space-y-6 relative">

                {/* ALERT ALERT POPUP */}
                {alertMsg && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <div className="bg-slate-900 border border-red-500/50 rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-2">
                                    <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-white">Access Denied</h3>
                                <p className="text-slate-400 text-sm">
                                    {alertMsg}
                                </p>
                                <button
                                    onClick={() => setAlertMsg(null)}
                                    className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl uppercase tracking-widest text-xs transition-all shadow-lg shadow-red-900/20"
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* OFFICIAL HEADER CARD - DARK OPS */}
                <div className="bg-slate-900 rounded-lg shadow-2xl border-l-4 border-indigo-500 p-6 flex flex-col md:flex-row justify-between items-center border-y border-r border-white/5">
                    <div className="flex items-center gap-4">
                        <div className="bg-slate-800 p-3 rounded-full border border-slate-700">
                            <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white uppercase tracking-tight font-mono">
                                TTE {tcName}
                            </h1>
                            <div className="flex gap-4 text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">
                                <span className="bg-slate-800 px-1 py-0.5 rounded text-indigo-400">ID: {employeeId}</span>
                                <span>•</span>
                                <span>{zone}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 md:mt-0 flex gap-8 text-sm font-medium">
                        <div className="text-right">
                            <div className="text-[10px] uppercase text-slate-500 font-bold tracking-widest">Shift Start</div>
                            <div className="text-slate-200 font-mono text-lg">08:00 <span className="text-xs text-slate-500">HRS</span></div>
                        </div>
                        <div className="text-right">
                            <div className="text-[10px] uppercase text-slate-500 font-bold tracking-widest">Status</div>
                            <div className="text-green-400 font-bold flex items-center justify-end gap-2 text-lg">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.6)]" /> ON DUTY
                            </div>
                        </div>
                    </div>
                </div>

                {/* METRICS ROW (Dense Dark) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-900 p-4 rounded-md border border-slate-800 shadow-lg flex flex-col justify-between group hover:border-indigo-500/50 transition-all">
                        <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider group-hover:text-indigo-400">Total PAX</div>
                        <div className="text-3xl font-mono font-bold text-white mt-2">1,248</div>
                    </div>
                    <div className="bg-slate-900 p-4 rounded-md border border-slate-800 shadow-lg flex flex-col justify-between group hover:border-green-500/50 transition-all">
                        <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider group-hover:text-green-400">Verified</div>
                        <div className="text-3xl font-mono font-bold text-white mt-2">128 <span className="text-xs text-green-500 font-sans ml-1">(10%)</span></div>
                    </div>
                    <div className="bg-slate-900 p-4 rounded-md border border-slate-800 shadow-lg flex flex-col justify-between group hover:border-yellow-500/50 transition-all">
                        <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider group-hover:text-yellow-400">Pending / Absent</div>
                        <div className="text-3xl font-mono font-bold text-white mt-2">45</div>
                    </div>

                    {/* Quick PNR Search */}
                    <div className="bg-slate-900 p-4 rounded-md border border-slate-800 shadow-lg flex flex-col justify-between group hover:border-blue-500/50 transition-all">
                        <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider group-hover:text-blue-400">Quick PNR Search</div>
                        <div className="mt-2 flex">
                            <input
                                type="text"
                                placeholder="Enter PNR..."
                                className="w-full bg-slate-800 border-none text-white text-sm font-mono focus:ring-1 focus:ring-blue-500 rounded-l p-1 placeholder:text-slate-600"
                                onKeyDown={(e) => e.key === 'Enter' && window.open(`/trains/pnr?pnrNumber=${e.target.value}`, '_blank')}
                            />
                            <button className="bg-slate-700 text-white px-2 rounded-r hover:bg-slate-600">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Primary Action Button (Full Width Mobile, Auto Elsewhere) */}
                <button
                    onClick={() => navigate("/tc")}
                    className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white p-4 rounded-md shadow-lg shadow-indigo-900/20 flex flex-row items-center justify-center gap-2 font-bold transition-all uppercase text-xs tracking-widest border border-indigo-500 group"
                >
                    <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                    <span>Open Terminal</span>
                </button>

                {/* ASSIGNED TRAINS TABLE (Dark Grid) */}
                <div className="bg-slate-900 shadow-2xl border border-slate-800 rounded-lg overflow-hidden">
                    <div className="px-5 py-3 bg-slate-950/50 border-b border-white/5 flex justify-between items-center">
                        <h3 className="font-bold text-slate-300 uppercase text-xs tracking-widest flex items-center gap-2">
                            <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                            Assigned Duties
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-slate-950 text-slate-500 border-b border-white/5 uppercase text-[10px] font-bold tracking-widest">
                                    <th className="px-5 py-4">Train Details</th>
                                    <th className="px-5 py-4">Schedule</th>
                                    <th className="px-5 py-4 text-center">Chart Status</th>
                                    <th className="px-5 py-4 text-right">Manifest</th>
                                    <th className="px-5 py-4 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-slate-400">
                                {assignments.map((train, idx) => (
                                    <tr key={idx} className="hover:bg-indigo-500/10 transition-colors group">
                                        <td className="px-5 py-4">
                                            <div className="flex items-start gap-3">
                                                <div className="mt-0.5 font-mono text-xs font-bold bg-slate-800 text-indigo-300 px-1.5 py-0.5 rounded border border-slate-700 group-hover:border-indigo-500/30 transition-colors">
                                                    {train.no}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-200 text-sm group-hover:text-white transition-colors">{train.name}</div>
                                                    <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1 uppercase font-bold tracking-wide">
                                                        {train.from} <span className="text-slate-600">➜</span> {train.to}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="font-mono text-slate-200 font-bold">{train.dep}</div>
                                            <div className="text-[10px] text-slate-500 uppercase">Departure</div>
                                        </td>
                                        <td className="px-5 py-4 text-center">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${train.chart_status === 'PREPARED'
                                                ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                                : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                                }`}>
                                                {train.chart_status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <div className="text-slate-200 font-mono font-bold">{train.pnr_count}</div>
                                            <div className="text-[10px] text-slate-500 uppercase">{train.coach_count} Coaches</div>
                                        </td>
                                        <td className="px-5 py-4 text-center">
                                            <button
                                                onClick={() => handleAccess(train)}
                                                className="text-indigo-400 hover:text-white font-bold text-[10px] uppercase border border-indigo-500/30 hover:bg-indigo-600 hover:border-indigo-600 px-3 py-1.5 rounded transition-all tracking-wider"
                                            >
                                                Access
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="bg-slate-950/30 px-5 py-2 border-t border-white/5 text-[10px] text-center text-slate-600 uppercase font-bold tracking-widest">
                        System Status: Online • Last Sync: 10:42 AM
                    </div>
                </div>

            </div>
        </PageLayout >
    );
}
