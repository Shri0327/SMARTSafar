import { useState } from "react";
import PageLayout from "../../components/layout/PageLayout";

const CLASSES = [
    { code: "1A", name: "First AC", price: "₹3450", available: 12, rac: 0, wl: 0, color: "bg-purple-100 text-purple-700 border-purple-200" },
    { code: "2A", name: "2 Tier AC", price: "₹2100", available: 45, rac: 0, wl: 0, color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
    { code: "3A", name: "3 Tier AC", price: "₹1450", available: 0, rac: 12, wl: 0, color: "bg-blue-100 text-blue-700 border-blue-200" },
    { code: "SL", name: "Sleeper", price: "₹650", available: 0, rac: 0, wl: 34, color: "bg-slate-100 text-slate-700 border-slate-200" },
    { code: "CC", name: "Chair Car", price: "₹890", available: 102, rac: 0, wl: 0, color: "bg-teal-100 text-teal-700 border-teal-200" },
    { code: "2S", name: "Second Sitting", price: "₹240", available: 0, rac: 0, wl: 156, color: "bg-orange-100 text-orange-700 border-orange-200" },
];

const COACHES = [
    { type: 'LOCO', label: 'ENG' },
    { type: 'GEN', label: 'GS' },
    { type: '1A', label: 'H1' },
    { type: '2A', label: 'A1' },
    { type: '2A', label: 'A2' },
    { type: '3A', label: 'B1' },
    { type: '3A', label: 'B2' },
    { type: '3A', label: 'B3' },
    { type: 'SL', label: 'S1' },
    { type: 'SL', label: 'S2' },
    { type: 'SL', label: 'S3' },
    { type: 'SL', label: 'S4' },
    { type: 'GEN', label: 'GS' },
    { type: 'GUARD', label: 'EOG' },
];

export default function SeatAvailability() {
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [selectedClass, setSelectedClass] = useState(null);

    const handleSearch = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setSearched(true);
        }, 1500);
    };

    return (
        <PageLayout title="Seat Availability">
            <div className="max-w-6xl mx-auto space-y-12 pb-20">

                {/* Search Box */}
                <div className={`bg-white rounded-3xl shadow-xl p-8 border border-slate-100 relative overflow-hidden transition-all duration-500 ${searched ? 'scale-95 opacity-80 hover:opacity-100' : 'scale-100'}`}>
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-500 to-indigo-500"></div>
                    <div className="grid md:grid-cols-4 gap-6 relative z-10">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Train Number</label>
                            <input type="text" placeholder="e.g. 12951" className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 rounded-xl px-4 py-3 font-bold text-slate-800 transition-all outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">From Station</label>
                            <input type="text" placeholder="Source Code" className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 rounded-xl px-4 py-3 font-bold text-slate-800 transition-all outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">To Station</label>
                            <input type="text" placeholder="Dest Code" className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 rounded-xl px-4 py-3 font-bold text-slate-800 transition-all outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Date</label>
                            <input type="date" className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 rounded-xl px-4 py-3 font-bold text-slate-800 transition-all outline-none" />
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={handleSearch}
                            disabled={loading}
                            className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg shadow-brand-600/20 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Fetching Availability...' : 'Find Seats'}
                        </button>
                    </div>
                </div>

                {/* Results Grid */}
                {searched && (
                    <div className="animate-fade-in-up space-y-12">

                        {/* Visual Train Consist */}
                        <div className="overflow-x-auto pb-6 -mx-4 px-4 scrollbar-hide">
                            <div className="flex items-end gap-1 min-w-max mx-auto px-4">
                                {COACHES.map((coach, i) => (
                                    <div key={i} className="flex flex-col items-center gap-2 group cursor-pointer" onClick={() => setSelectedClass(coach.type === 'LOCO' || coach.type === 'GUARD' ? null : coach.type)}>
                                        <div className={`
                                        w-16 h-10 rounded-lg flex items-center justify-center text-xs font-bold border-2 transition-all shadow-sm
                                        ${coach.type === 'LOCO' ? 'bg-slate-800 text-white border-slate-900 rounded-tr-3xl rounded-tl-xl' : ''}
                                        ${coach.type === 'GEN' ? 'bg-slate-200 text-slate-500 border-slate-300' : ''}
                                        ${coach.type === 'GUARD' ? 'bg-slate-800 text-white border-slate-900 rounded-tl-3xl rounded-tr-xl' : ''}
                                        ${!['LOCO', 'GEN', 'GUARD'].includes(coach.type) ? 'bg-white text-slate-700 border-slate-200 group-hover:-translate-y-1 group-hover:border-brand-400 group-hover:shadow-md' : ''}
                                        ${selectedClass === coach.type ? 'ring-2 ring-brand-500 border-brand-500 bg-brand-50 transform -translate-y-1' : ''}
                                    `}>
                                            {coach.label}
                                        </div>
                                        <div className="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-brand-300 transition-colors"></div>
                                    </div>
                                ))}
                            </div>
                            <div className="h-1 w-full bg-slate-200 mt-[-5px] rounded-full relative -z-10"></div>
                            <div className="text-center mt-4 text-sm text-slate-400 font-medium">Click on a coach to filter availability</div>
                        </div>

                        {/* Classes Grid */}
                        <div>
                            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                                Availability Matrix
                                {selectedClass && <span className="text-sm font-normal text-slate-400 bg-white/10 px-3 py-1 rounded-full">Filtering for {selectedClass}</span>}
                                {selectedClass && <button onClick={() => setSelectedClass(null)} className="text-xs text-brand-300 underline hover:text-white">Clear</button>}
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {CLASSES.filter(c => !selectedClass || c.code === selectedClass).map((cls) => {
                                    // Logic for styling based on status
                                    let statusColor = "border-slate-200";
                                    let statusBg = "bg-white";
                                    let statusText = "text-slate-500";
                                    let availabilityText = "AVAILABLE";

                                    if (cls.available > 0) {
                                        statusColor = "border-green-500/50";
                                        statusBg = "bg-green-50";
                                        statusText = "text-green-600";
                                        availabilityText = `AVAILABLE-${cls.available}`;
                                    } else if (cls.rac > 0) {
                                        statusColor = "border-orange-400/50";
                                        statusBg = "bg-orange-50";
                                        statusText = "text-orange-600";
                                        availabilityText = `RAC-${cls.rac}`;
                                    } else {
                                        statusColor = "border-red-500/50";
                                        statusBg = "bg-red-50";
                                        statusText = "text-red-600";
                                        availabilityText = `WL-${cls.wl}`;
                                    }

                                    return (
                                        <div key={cls.code} className={`relative bg-white rounded-2xl p-6 border-2 ${statusColor} shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl cursor-pointer group`}>
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h4 className="text-3xl font-black text-slate-800">{cls.code}</h4>
                                                    <p className="text-sm font-medium text-slate-500">{cls.name}</p>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-xl font-bold text-slate-800">{cls.price}</div>
                                                    <div className="text-xs font-bold text-slate-400">Base Fare</div>
                                                </div>
                                            </div>

                                            <div className={`py-4 px-4 rounded-xl font-mono font-bold text-center text-lg ${statusBg} ${statusText} border border-transparent group-hover:bg-white group-hover:border-current transition-colors`}>
                                                {availabilityText}
                                            </div>

                                            {/* Probability Bar */}
                                            <div className="mt-6">
                                                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase mb-1">
                                                    <span>Confirmation Probability</span>
                                                    <span className={`${cls.available > 0 ? 'text-green-600' : cls.rac > 0 ? 'text-orange-500' : 'text-red-500'}`}>
                                                        {cls.available > 0 ? '100%' : cls.rac > 0 ? '85%' : '42%'}
                                                    </span>
                                                </div>
                                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${cls.available > 0 ? 'bg-green-500' : cls.rac > 0 ? 'bg-orange-500' : 'bg-red-500'}`}
                                                        style={{ width: cls.available > 0 ? '100%' : cls.rac > 0 ? '85%' : '42%' }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </PageLayout>
    );
}
