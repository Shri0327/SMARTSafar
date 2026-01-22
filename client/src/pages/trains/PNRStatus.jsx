import PageLayout from "../../components/layout/PageLayout";

export default function PNRStatus() {
    return (
        <PageLayout title="Check PNR Status">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-10 text-center transition-all hover:bg-white/10 duration-500">
                    <p className="text-slate-300 mb-8 text-lg font-light">Enter your 10-digit PNR number below to get real-time status updates.</p>

                    <div className="relative group">
                        <input
                            type="text"
                            placeholder="Enter 10-digit PNR Number"
                            className="w-full bg-slate-800/50 text-white text-center text-2xl tracking-widest placeholder-slate-500 p-6 rounded-2xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70 font-mono"
                            maxLength={10}
                        />
                        <button className="mt-8 w-full py-4 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-bold text-lg rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-900/30 ring-1 ring-white/20">
                            Check Status
                        </button>
                    </div>
                </div>
            </div>
        </PageLayout>
    );
}
