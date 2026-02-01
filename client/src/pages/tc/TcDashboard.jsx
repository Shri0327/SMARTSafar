import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TcLayout from "../../components/layout/TcLayout";
import { fetchAssignedTrains } from "../../api/ticketCollector.api";

export default function TcDashboard() {
    const navigate = useNavigate();
    const [tcUser, setTcUser] = useState({ name: "Officer", employee_code: "---" });
    const [assignments, setAssignments] = useState([]);

    useEffect(() => {
        const storedUser = localStorage.getItem("tcUser");
        if (storedUser) {
            setTcUser(JSON.parse(storedUser));
        }
        loadAssignments();
    }, []);

    const loadAssignments = async () => {
        try {
            const res = await fetchAssignedTrains();
            // Handle potentially missing fields gracefully
            setAssignments(res.data);
        } catch (err) {
            console.error("Failed to load assignments", err);
        }
    };

    return (
        <TcLayout title="Duty Roster">
            <div className="max-w-7xl mx-auto space-y-8 relative">

                {/* HEADER: Identity & PNR Search */}
                <div className="flex flex-col md:flex-row justify-between items-end gap-6 bg-slate-900/50 border border-white/5 p-6 rounded-2xl backdrop-blur-sm">
                    {/* Identity */}
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-0.5 rounded-full shadow-lg shadow-indigo-500/20">
                            <div className="bg-slate-900 p-3 rounded-full">
                                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            </div>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white uppercase tracking-tight font-display">
                                TTE {tcUser.name}
                            </h1>
                            <div className="flex gap-3 text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">
                                <span className="text-indigo-400">ID: {tcUser.employee_code || tcUser.code}</span>
                                <span className="w-1 h-1 bg-slate-600 rounded-full mt-1.5"></span>
                                <span className="text-green-400 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                                    On Duty
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Integrated PNR Search */}
                    <div className="w-full md:max-w-md">
                        <div className="relative group">
                            {/* <input
                                type="text"
                                placeholder="Quick PNR Search..."
                                className="w-full bg-slate-800 border-none text-white text-sm font-mono focus:ring-2 focus:ring-indigo-500 rounded-xl py-3 pl-4 pr-12 placeholder:text-slate-500 shadow-inner group-hover:bg-slate-800/80 transition-all"
                                onKeyDown={(e) => e.key === 'Enter' && window.open(`/trains/pnr?pnrNumber=${e.target.value}`, '_blank')}
                            />
                            <button className="absolute right-2 top-2 p-1 text-slate-400 hover:text-white transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </button> */}
                        </div>
                    </div>
                </div>

                {/* MAIN CONTENT: ASSIGNED DUTIES ONLY */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                    <div className="px-6 py-4 bg-slate-950/50 border-b border-white/5 flex items-center justify-between">
                        <h3 className="font-bold text-slate-300 uppercase text-xs tracking-widest flex items-center gap-2">
                            <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                            Assigned Duties
                        </h3>
                        {assignments.length > 0 && <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">{assignments.length} Active</span>}
                    </div>

                    {assignments.length === 0 ? (
                        <div className="p-12 text-center text-slate-500">
                            <svg className="w-12 h-12 mx-auto mb-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <p className="text-lg font-medium text-slate-400">No upcoming duties found</p>
                            <p className="text-sm text-slate-600 mt-2">Your weekly roster is empty.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="bg-slate-950 text-slate-500 border-b border-white/5 uppercase text-[10px] font-bold tracking-widest">
                                        <th className="px-6 py-4">Train Details</th>
                                        <th className="px-6 py-4">Journey Date</th>
                                        <th className="px-6 py-4 text-center">Status</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-slate-400">
                                    {assignments.map((train, idx) => (
                                        <tr key={idx} className="hover:bg-indigo-500/5 transition-colors group">
                                            <td className="px-6 py-5">
                                                <div className="flex items-start gap-3">
                                                    <div className="font-mono text-xs font-bold bg-slate-800 text-indigo-300 px-2 py-1 rounded border border-slate-700 group-hover:border-indigo-500/30 transition-colors">
                                                        {train.train_number}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-200 text-sm group-hover:text-white transition-colors">{train.train_name}</div>
                                                        <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1 uppercase font-bold tracking-wide">
                                                            Weekly Schedule
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col">
                                                    <span className="font-mono text-slate-200 font-bold">
                                                        {new Date(train.journey_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                                    </span>
                                                    <span className="text-[10px] text-slate-600 font-medium">
                                                        {new Date(train.journey_date).getFullYear()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border bg-green-500/10 text-green-400 border-green-500/20`}>
                                                    SCHEDULED
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <button
                                                    onClick={() => navigate(`/tc/coaches?trainQuery=${train.train_number}&journeyDate=${train.journey_date}`)}
                                                    className="group/btn relative inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-all shadow-lg shadow-indigo-900/20"
                                                >
                                                    Start Duty
                                                    <svg className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </div>
        </TcLayout>
    );
}
