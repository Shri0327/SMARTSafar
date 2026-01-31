import { useRef } from 'react';
import { Link } from 'react-router-dom';

const features = [
    {
        title: "Live Train Status",
        description: "Real-time GPS tracking for every train. Know exactly where you are.",
        icon: (className) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 2v4" /><path d="m16.2 7.8 2.9-2.9" /><path d="M18 12h4" /><path d="m16.2 16.2 2.9 2.9" /><path d="M12 18v4" /><path d="m4.9 19.1 2.9-2.9" /><path d="M2 12h4" /><path d="m4.9 4.9 2.9 2.9" /></svg>),
        to: "/trains/live",
        color: "bg-blue-500",
        gradient: "from-blue-500/20 to-transparent"
    },
    {
        title: "PNR Status Check",
        description: "Get instant updates on your booking status. Easy access anytime, anywhere.",
        icon: (className) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" /></svg>),
        to: "/trains/pnr",
        color: "bg-indigo-500",
        gradient: "from-indigo-500/20 to-transparent"
    },
    {
        title: "Seat Availability",
        description: "Instantly check seats across all quotas. View detailed coach positions.",
        icon: (className) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 9h-4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2z" /><path d="M15 9V5a3 3 0 0 0-3-3h-2" /><path d="M7 13h4" /><path d="M5 21v-8a2 2 0 0 1 2-2h4" /><path d="M19 21v-2" /><path d="M5 21v-2" /></svg>),
        to: "/trains/seats",
        color: "bg-purple-500",
        gradient: "from-purple-500/20 to-transparent"
    },
    {
        title: "Instant Refunds",
        description: "One-tap cancellation with instant refunds to your source account.",
        icon: (className) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>),
        to: "/booking/seats",
        color: "bg-green-500",
        gradient: "from-green-500/20 to-transparent"
    }
];

export default function Features() {
    return (
        <section className="py-24 bg-slate-900 relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-1/2 left-1/4 w-[800px] h-[800px] bg-brand-600/10 rounded-full blur-[128px] pointer-events-none -translate-y-1/2" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6 leading-tight">
                        Designed for the <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-purple-300">Modern Traveler</span>
                    </h2>
                    <p className="text-slate-400 text-lg md:text-xl font-light">
                        Experience feautures crafted to make your journey seamless, informed, and enjoyable.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                    {features.map((feature, index) => (
                        <Link
                            key={index}
                            to={feature.to}
                            className="group relative p-8 rounded-[2rem] bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1"
                        >
                            {/* Hover Gradient */}
                            <div className={`absolute inset-0 rounded-[2rem] bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

                            <div className="relative z-10 flex flex-col h-full">
                                <div className={`w-14 h-14 rounded-2xl bg-slate-800/80 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-110 group-hover:bg-white group-hover:text-slate-900 transition-all duration-300 shadow-lg`}>
                                    {feature.icon("w-7 h-7")}
                                </div>

                                <h3 className="text-xl font-display font-bold text-white mb-3">{feature.title}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed flex-grow">{feature.description}</p>

                                <div className="mt-8 flex items-center gap-2 text-sm font-bold text-brand-300 group-hover:text-white transition-colors">
                                    <span>Try Feature</span>
                                    <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
