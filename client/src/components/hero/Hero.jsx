import SearchBar from './SearchBar';

export default function Hero() {
    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-900">
            {/* Animated Background Mesh */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-600/30 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/30 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
                <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-blue-500/20 rounded-full blur-[100px] animate-float" />
            </div>

            <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 flex flex-col items-center gap-16">

                {/* Text Content */}
                <div className="text-center space-y-8 max-w-5xl">
                    <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-brand-100 text-sm font-semibold tracking-wide animate-fade-in-up uppercase shadow-lg shadow-black/10">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_10px_rgba(74,222,128,0.5)]" />
                        No. 1 Travel App in India
                    </div>

                    <h1 className="text-6xl md:text-8xl font-display font-bold tracking-tight text-white leading-[1.1] drop-shadow-2xl">
                        Make Your Journey <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-white to-purple-300 animate-gradient-x">
                            Smart & Simple
                        </span>
                    </h1>

                    <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto font-light leading-relaxed">
                        Book train tickets, check PNR status, and track live trains seamlessly. <br className="hidden md:block" />Experience the future of travel with <span className="text-white font-medium">SmartSafar</span>.
                    </p>
                </div>

                {/* Search Widget Container */}
                <div className="w-full max-w-5xl z-10 animate-fade-in-up delay-200">
                    <div className="transition-all duration-500 hover:scale-[1.01] hover:shadow-2xl shadow-brand-900/20">
                        <SearchBar />
                    </div>
                </div>

                {/* Trust Indicators */}
                <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-slate-400 text-sm font-medium pt-4 animate-fade-in-up delay-300">
                    <div className="flex items-center gap-3 transition-colors hover:text-white group cursor-default">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-brand-500/20 transition-colors">
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                        </div>
                        <span>Instant Refunds</span>
                    </div>
                    <div className="flex items-center gap-3 transition-colors hover:text-white group cursor-default">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-brand-500/20 transition-colors">
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                        </div>
                        <span>100% Secure Payments</span>
                    </div>
                    <div className="flex items-center gap-3 transition-colors hover:text-white group cursor-default">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-brand-500/20 transition-colors">
                            <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                        </div>
                        <span>24/7 Support</span>
                    </div>
                </div>

            </div>
        </div>
    );
}
