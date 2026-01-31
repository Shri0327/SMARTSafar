import SearchBar from './SearchBar';

export default function Hero() {
    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-900">
            {/* Animated Background Mesh */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-600/20 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
                <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[100px] animate-float" />
            </div>

            <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 flex flex-col items-center gap-12 z-10 border-b border-white/5 pb-24">

                {/* Text Content */}
                <div className="text-center space-y-6 max-w-4xl">
                    <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-brand-200 text-xs font-bold tracking-widest uppercase shadow-xl animate-fade-in-up hover:bg-white/10 transition-colors cursor-default">
                        <span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)] animate-pulse" />
                        Live Train Status & Instant Booking
                    </div>

                    <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-white leading-[1.1] drop-shadow-2xl animate-fade-in-up delay-100">
                        Experience the <br />
                        Smartest Way to Travel
                    </h1>

                    <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed animate-fade-in-up delay-200">
                        Seamlessly track trains, check PNR status, and book tickets with an interface designed for the modern traveler.
                    </p>
                </div>

                {/* Search Widget Container */}
                <div className="w-full max-w-5xl animate-fade-in-up delay-300">
                    <SearchBar />
                </div>

                {/* Trust Indicators */}
                <div className="flex flex-wrap justify-center gap-8 text-slate-400 text-sm font-medium pt-8 animate-fade-in-up delay-500">
                    {["Instant Refunds", "100% Secure Payments", "24/7 Support"].map((text, i) => (
                        <div key={i} className="flex items-center gap-2 transition-all hover:text-white hover:scale-105 cursor-default group py-2 px-4 rounded-full hover:bg-white/5">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-brand-400 transition-colors shadow-sm group-hover:shadow-[0_0_8px_rgba(129,140,248,0.6)]" />
                            <span>{text}</span>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}

