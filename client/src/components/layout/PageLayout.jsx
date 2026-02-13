import Navbar from "../Navbar";

export default function PageLayout({ children, title }) {
    return (
        <div className="relative min-h-screen overflow-x-hidden bg-slate-900 text-white selection:bg-brand-500/30">
            {/* Animated Background Mesh */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-600/20 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
                <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[100px] animate-float" />
            </div>

            <Navbar />

            <div className="relative z-10 pt-28 px-4 pb-12 max-w-7xl mx-auto">
                {title && (
                    <div className="mb-8 text-center animate-fade-in-up">
                        <h1 className="text-4xl md:text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 drop-shadow-lg">
                            {title}
                        </h1>
                        <div className="mt-2 w-24 h-1 bg-gradient-to-r from-brand-500 to-purple-500 mx-auto rounded-full" />
                    </div>
                )}
                <div className="animate-fade-in-up delay-100">
                    {children}
                </div>
            </div>
        </div>
    );
}
