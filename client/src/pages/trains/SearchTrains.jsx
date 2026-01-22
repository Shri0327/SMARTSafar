import PageLayout from "../../components/layout/PageLayout";

export default function SearchTrains() {
    return (
        <PageLayout title="Search Trains">
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8 md:p-12 transition-all hover:bg-white/10 duration-500">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-brand-200 uppercase tracking-wider group-hover:text-white transition-colors">From Station</label>
                        <input
                            type="text"
                            placeholder="e.g. New Delhi"
                            className="w-full bg-slate-800/50 text-white placeholder-slate-400 p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70"
                        />
                    </div>
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-brand-200 uppercase tracking-wider group-hover:text-white transition-colors">To Station</label>
                        <input
                            type="text"
                            placeholder="e.g. Mumbai Central"
                            className="w-full bg-slate-800/50 text-white placeholder-slate-400 p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70"
                        />
                    </div>
                    <div className="space-y-3 group">
                        <label className="text-sm font-medium text-brand-200 uppercase tracking-wider group-hover:text-white transition-colors">Date</label>
                        <input
                            type="date"
                            className="w-full bg-slate-800/50 text-white placeholder-slate-400 p-4 rounded-xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70 [color-scheme:dark]"
                        />
                    </div>
                </div>
                <button className="mt-10 w-full py-4 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-bold text-lg rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-900/30 ring-1 ring-white/20">
                    Search Trains
                </button>
            </div>
        </PageLayout>
    );
}
