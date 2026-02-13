import { Link } from 'react-router-dom';

export default function AuthLayout({ children, title, subtitle }) {
    return (
        <div className="min-h-screen flex bg-white">
            {/* Left: Visual Side */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden items-center justify-center">
                {/* Animated Background Mesh */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-600/20 rounded-full blur-[120px] animate-pulse-slow" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
                    <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[100px] animate-float" />
                </div>

                <div className="relative z-10 max-w-lg px-8 text-center">
                    <h1 className="text-5xl font-display font-bold text-white mb-6 leading-tight">
                        Turn your journey into an <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-purple-300">experience</span>.
                    </h1>
                    <p className="text-slate-400 text-lg leading-relaxed">
                        Join thousands of travelers who have switched to the smartest way to travel by train in India.
                    </p>
                </div>
            </div>

            {/* Right: Form Side */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-12 relative">
                <Link to="/" className="absolute top-8 left-8 p-2 rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </Link>

                <div className="w-full max-w-md space-y-8">
                    <div className="text-center lg:text-left">
                        <Link to="/" className="inline-block lg:hidden mb-8 font-display font-bold text-2xl text-slate-900">
                            Smart<span className="text-brand-600">Safar</span>
                        </Link>
                        <h2 className="text-3xl font-bold font-display text-slate-900">{title}</h2>
                        <p className="mt-2 text-slate-500">{subtitle}</p>
                    </div>

                    {children}
                </div>
            </div>
        </div>
    );
}
