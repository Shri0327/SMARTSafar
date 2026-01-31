import { useRef, useEffect } from "react";

export default function LiveTrainStatus({ stations, train_no }) {
    // Find index of real current station
    const currentIndex = stations.findIndex((s) => s.is_current);
    const currentPos = currentIndex === -1 ? 0 : currentIndex;
    const currentStationRef = useRef(null);

    // Scroll to current station on mount
    useEffect(() => {
        if (currentStationRef.current) {
            currentStationRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }
    }, [stations]);

    return (
        <div className="w-full max-w-3xl mx-auto pb-8">
            {/* GLASSPMORPHIC HEADER */}
            <div className="sticky top-4 z-20 mb-12 mx-4">
                <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 shadow-2xl rounded-2xl p-6 flex items-center justify-between ring-1 ring-white/5">
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">
                            {train_no}
                        </h1>
                        <p className="text-slate-400 font-medium text-sm uppercase tracking-wide">
                            Live Running Status
                        </p>
                    </div>
                    <div className="text-right hidden sm:block">
                        <div className="text-xs text-slate-500 font-bold uppercase mb-1">Current Station</div>
                        <div className="text-lg font-bold text-brand-400"> {stations[currentPos]?.station || "N/A"}</div>
                    </div>
                </div>
            </div>

            {/* VERTICAL TIMELINE CONTAINER */}
            <div className="relative px-6">
                {/* Continuous Line */}
                <div className="absolute left-[42px] top-4 bottom-4 w-1 bg-white/10 rounded-full" />

                {/* Active Line Progress */}
                <div
                    className="absolute left-[42px] top-4 w-1 bg-gradient-to-b from-brand-500 to-indigo-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                    style={{ height: `${(currentPos / (stations.length - 1)) * 100}%` }}
                />

                <div className="space-y-8 relative">
                    {stations.map((s, i) => {
                        const isCurrent = i === currentPos;
                        const isPassed = i < currentPos;
                        const isFuture = i > currentPos;

                        return (
                            <div
                                key={i}
                                ref={isCurrent ? currentStationRef : null}
                                className={`flex gap-6 relative group ${isFuture ? "opacity-60 hover:opacity-100 transition-opacity" : ""}`}
                            >
                                {/* TIMELINE DOT */}
                                <div className="relative z-10 flex-shrink-0 mt-3">
                                    {isCurrent ? (
                                        <div className="relative">
                                            <div className="w-9 h-9 bg-brand-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.6)] animate-pulse border border-white/20">
                                                <div className="w-3 h-3 bg-white rounded-full shadow-sm" />
                                            </div>
                                            <div className="absolute -top-10 -left-6 whitespace-nowrap bg-brand-500/90 backdrop-blur text-white text-[10px] font-bold px-2 py-1 rounded-lg border border-brand-400/30 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                                                You Are Here
                                            </div>
                                        </div>
                                    ) : isPassed ? (
                                        <div className="w-9 h-9 bg-slate-900 border-[2px] border-brand-500/50 rounded-full flex items-center justify-center relative shadow-sm shadow-brand-500/10">
                                            <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                        </div>
                                    ) : (
                                        <div className="w-9 h-9 bg-slate-900 border-[2px] border-white/10 rounded-full" />
                                    )}
                                </div>

                                {/* CARD CONTENT */}
                                <div className={`flex-1 rounded-2xl p-5 border transition-all duration-300 ${isCurrent
                                    ? "bg-white/10 border-brand-500/30 shadow-[0_10px_40px_-10px_rgba(79,70,229,0.2)] scale-[1.02]"
                                    : "bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10"
                                    }`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className={`text-lg font-bold ${isCurrent ? "text-white" : "text-slate-200"}`}>
                                                {s.station}
                                            </h3>
                                            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mt-0.5">
                                                {s.day}, {s.date}
                                            </div>
                                        </div>

                                        {/* DELAY BADGE */}
                                        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${s.status === 'delayed'
                                            ? "bg-red-500/10 text-red-400 border-red-500/20"
                                            : "bg-green-500/10 text-green-400 border-green-500/20"}`}>
                                            {s.delay_text}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-slate-900/50 rounded-xl p-3 border border-white/5">
                                            <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Arrival</span>
                                            <span className="text-sm font-bold text-slate-300 font-mono">{s.arrival || "Start"}</span>
                                        </div>
                                        <div className="bg-slate-900/50 rounded-xl p-3 border border-white/5">
                                            <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Departure</span>
                                            <span className="text-sm font-bold text-slate-300 font-mono">{s.departure || "End"}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
