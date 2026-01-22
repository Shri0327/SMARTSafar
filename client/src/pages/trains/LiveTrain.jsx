import PageLayout from "../../components/layout/PageLayout";

export default function LiveTrain() {
    return (
        <PageLayout title="Live Train Status">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-10 transition-all hover:bg-white/10 duration-500">
                    <div className="flex flex-col md:flex-row gap-6">
                        <input
                            type="text"
                            placeholder="Enter Train Name or Number"
                            className="flex-1 bg-slate-800/50 text-white placeholder-slate-400 p-5 rounded-2xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all hover:bg-slate-800/70 text-lg"
                        />
                        <button className="px-10 py-5 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-bold text-lg rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-900/30 ring-1 ring-white/20 whitespace-nowrap">
                            Track Live
                        </button>
                    </div>

                    {/* Recent Search Chips (Mock) */}
                    <div className="mt-8 flex flex-wrap gap-3 justify-center">
                        {['12002 Shatabdi', '22436 Vande Bharat', '12951 Rajdhani'].map((train) => (
                            <button key={train} className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 hover:border-brand-500/50 text-sm text-slate-300 hover:text-white transition-all">
                                {train}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </PageLayout>
    );
}
