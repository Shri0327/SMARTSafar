import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function About() {
    return (
        <div className="bg-slate-50 min-h-screen">
            <Navbar />
            <div className="pt-32 pb-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-8">About SmartSafar</h1>

                <div className="prose prose-lg prose-slate text-slate-600">
                    <p className="lead text-xl">
                        We are on a mission to simplify train travel for millions of Indians. Born from the frustration of complex booking systems and uncertain delays, SmartSafar is your intelligent travel companion.
                    </p>

                    <h3 className="text-2xl font-bold text-slate-900 mt-12 mb-4">Our Story</h3>
                    <p>
                        SmartSafar started in 2024 with a simple idea: Why can't checking a PNR status be instant? Why can't live tracking be accurate? We combined cutting-edge GPS technology with a user-first design philosophy to build an app that respects your time.
                    </p>

                    <h3 className="text-2xl font-bold text-slate-900 mt-12 mb-4">What We Stand For</h3>
                    <ul className="list-disc pl-6 space-y-2">
                        <li><strong>Reliability:</strong> Data you can trust, verified in real-time.</li>
                        <li><strong>Speed:</strong> An interface that gets you answers in seconds, not minutes.</li>
                        <li><strong>Transparency:</strong> No hidden fees, no confusing terms.</li>
                    </ul>
                </div>
            </div>
            <Footer />
        </div>
    );
}
