import { useRef, useEffect } from "react";

export default function TcTrainVisualizer({ coaches, selectedCoachId, onCoachClick }) {
    const scrollRef = useRef(null);

    // Auto-scroll to selected coach
    useEffect(() => {
        if (selectedCoachId && scrollRef.current) {
            const selectedEl = document.getElementById(`coach-${selectedCoachId}`);
            if (selectedEl) {
                selectedEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }
    }, [selectedCoachId]);

    return (
        <div className="w-full bg-slate-800/50 backdrop-blur-md border-b border-white/10 overflow-hidden mb-6">
            <div
                ref={scrollRef}
                className="flex items-end gap-2 p-6 overflow-x-auto pb-8 snap-x no-scrollbar"
                style={{ scrollPadding: '2rem' }}
            >
                {/* ENGINE */}
                <div className="flex-shrink-0 flex flex-col items-center">
                    <div className="w-40 h-24 bg-gradient-to-r from-red-600 to-red-800 rounded-2xl rounded-tr-3xl relative shadow-lg shadow-red-900/50 border border-white/10 flex items-center justify-center group">
                        {/* Windows */}
                        <div className="absolute top-3 right-4 w-12 h-8 bg-blue-300/80 rounded" />
                        <div className="absolute top-3 right-10 w-2 h-8 bg-black/20" />

                        {/* Wheels */}
                        <div className="absolute -bottom-3 left-4 w-8 h-8 rounded-full bg-slate-900 border-4 border-slate-500 animate-spin-slow" />
                        <div className="absolute -bottom-3 right-4 w-8 h-8 rounded-full bg-slate-900 border-4 border-slate-500 animate-spin-slow" />

                        {/* Text */}
                        <span className="text-white/50 text-[10px] uppercase font-bold tracking-widest mt-12">Engine</span>
                    </div>
                    <div className="h-1 w-full bg-slate-700 mt-3" /> {/* Track */}
                </div>

                {/* CONNECTOR */}
                <div className="w-4 h-2 bg-slate-600 flex-shrink-0 self-center mb-10" />

                {/* COACHES */}
                {coaches.map((coach, idx) => {
                    const isSelected = String(coach.coach_id) === String(selectedCoachId);

                    return (
                        <div key={coach.coach_id} className="flex flex-shrink-0 items-end gap-1 snap-center">
                            <div
                                id={`coach-${coach.coach_id}`}
                                onClick={() => onCoachClick && onCoachClick(coach)}
                                className={`
                            w-32 h-20 relative cursor-pointer transition-all duration-300 group
                            ${isSelected
                                        ? 'bg-gradient-to-b from-indigo-500 to-indigo-700 -translate-y-2 shadow-xl shadow-indigo-500/30'
                                        : 'bg-slate-700 hover:bg-slate-600 hover:-translate-y-1'
                                    }
                            rounded-xl border border-white/10 flex flex-col items-center justify-center
                        `}
                            >
                                {/* Windows */}
                                <div className="flex gap-2 mb-2 px-3 w-full justify-between">
                                    <div className={`w-6 h-4 rounded-sm ${isSelected ? 'bg-indigo-200/50' : 'bg-slate-800/50'}`} />
                                    <div className={`w-6 h-4 rounded-sm ${isSelected ? 'bg-indigo-200/50' : 'bg-slate-800/50'}`} />
                                    <div className={`w-6 h-4 rounded-sm ${isSelected ? 'bg-indigo-200/50' : 'bg-slate-800/50'}`} />
                                </div>

                                <span className={`text-lg font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                                    {coach.coach_number}
                                </span>

                                {/* Status Dot */}
                                <div className="absolute top-2 right-2">
                                    {coach.verified_count > 0 ? (
                                        <div className="w-2 h-2 rounded-full bg-green-400 shadow-lg shadow-green-400/50" />
                                    ) : (
                                        <div className="w-2 h-2 rounded-full bg-slate-500/50" />
                                    )}
                                </div>

                                {/* Wheels */}
                                <div className="absolute -bottom-3 left-4 w-6 h-6 rounded-full bg-slate-900 border-4 border-slate-500" />
                                <div className="absolute -bottom-3 right-4 w-6 h-6 rounded-full bg-slate-900 border-4 border-slate-500" />
                            </div>

                            {/* Connector (if not last) */}
                            {idx < coaches.length - 1 && (
                                <div className="w-2 h-2 bg-slate-600 flex-shrink-0 self-center mb-8" />
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    );
}
