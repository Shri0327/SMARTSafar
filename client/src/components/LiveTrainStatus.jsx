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
    }, []);

    return (
        <div className="w-full max-w-3xl mx-auto pb-12">
            {/* GLASSPMORPHIC HEADER */}
            <div className="sticky top-4 z-20 mb-8 mx-4">
                <div className="bg-white/90 backdrop-blur-xl border border-white/40 shadow-xl rounded-2xl p-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">
                            {train_no}
                        </h1>
                        <p className="text-slate-500 font-medium text-sm uppercase tracking-wide">
                            Live Running Status
                        </p>
                    </div>
                    <div className="text-right hidden sm:block">
                        <div className="text-xs text-slate-400 font-bold uppercase mb-1">Current Station</div>
                        <div className="text-lg font-bold text-indigo-600"> {stations[currentPos]?.station || "N/A"}</div>
                    </div>
                </div>
            </div>

            {/* VERTICAL TIMELINE CONTAINER */}
            <div className="relative px-6">
                {/* Continuous Line */}
                <div className="absolute left-[42px] top-4 bottom-4 w-1 bg-gray-100 rounded-full" />

                {/* Active Line Progress */}
                <div
                    className="absolute left-[42px] top-4 w-1 bg-gradient-to-b from-green-500 to-indigo-500 rounded-full transition-all duration-1000 ease-out"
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
                                            <div className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_0_6px_rgba(99,102,241,0.2)] animate-pulse">
                                                <div className="w-3 h-3 bg-white rounded-full" />
                                            </div>
                                            <div className="absolute -top-10 -left-6 whitespace-nowrap bg-black text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                                You Are Here
                                            </div>
                                        </div>
                                    ) : isPassed ? (
                                        <div className="w-9 h-9 bg-white border-[3px] border-green-500 rounded-full flex items-center justify-center relative shadow-sm">
                                            <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                        </div>
                                    ) : (
                                        <div className="w-9 h-9 bg-white border-[3px] border-gray-200 rounded-full shadow-sm" />
                                    )}
                                </div>

                                {/* CARD CONTENT */}
                                <div className={`flex-1 rounded-2xl p-5 border transition-all duration-300 ${isCurrent
                                    ? "bg-white border-indigo-100 shadow-[0_10px_40px_-10px_rgba(79,70,229,0.2)] scale-[1.02]"
                                    : "bg-white border-gray-50 shadow-sm hover:shadow-md hover:border-gray-200"
                                    }`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className={`text-lg font-bold ${isCurrent ? "text-indigo-900" : "text-gray-700"}`}>
                                                {s.station}
                                            </h3>
                                            <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mt-0.5">
                                                {s.day}, {s.date}
                                            </div>
                                        </div>

                                        {/* DELAY BADGE */}
                                        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${s.status === 'delayed'
                                            ? "bg-red-50 text-red-600 border-red-100"
                                            : "bg-green-50 text-green-600 border-green-100"}`}>
                                            {s.delay_text}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                            <span className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Arrival</span>
                                            <span className="text-sm font-bold text-gray-700 font-mono">{s.arrival || "Start"}</span>
                                        </div>
                                        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                            <span className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Departure</span>
                                            <span className="text-sm font-bold text-gray-700 font-mono">{s.departure || "End"}</span>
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
