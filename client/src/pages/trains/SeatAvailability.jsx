import PageLayout from "../../components/layout/PageLayout";

export default function SeatAvailability() {
    return (
        <PageLayout title="Seat Availability">
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8 md:p-12 transition-all hover:bg-white/10 duration-500">
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-brand-200 uppercase tracking-wider group-hover:text-white transition-colors">Train Number</label>
                        <input type="text" placeholder="12345" className="w-full bg-slate-800/50 text-white placeholder-slate-400 p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70" />
                    </div>
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-brand-200 uppercase tracking-wider group-hover:text-white transition-colors">From</label>
                        <input type="text" placeholder="Source" className="w-full bg-slate-800/50 text-white placeholder-slate-400 p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70" />
                    </div>
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-brand-200 uppercase tracking-wider group-hover:text-white transition-colors">To</label>
                        <input type="text" placeholder="Destination" className="w-full bg-slate-800/50 text-white placeholder-slate-400 p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70" />
                    </div>
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-brand-200 uppercase tracking-wider group-hover:text-white transition-colors">Class</label>
                        <select className="w-full bg-slate-800/50 text-white p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70 appearance-none cursor-pointer">
                            <option className="bg-slate-900">All Classes</option>
                            <option className="bg-slate-900">Sleeper (SL)</option>
                            <option className="bg-slate-900">AC 3 Tier (3A)</option>
                            <option className="bg-slate-900">AC 2 Tier (2A)</option>
                            <option className="bg-slate-900">AC 1 Tier (1A)</option>
                        </select>
                    </div>
                </div>
                <button className="mt-10 w-full py-4 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-bold text-lg rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-900/30 ring-1 ring-white/20">
                    Check Seats
                </button>
            </div>
        </PageLayout>
    );
}
