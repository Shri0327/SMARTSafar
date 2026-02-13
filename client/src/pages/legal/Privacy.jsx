import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function Privacy() {
    return (
        <div className="bg-slate-50 min-h-screen">
            <Navbar />
            <div className="pt-32 pb-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-8">Privacy Policy</h1>

                <div className="prose prose-lg prose-slate text-slate-600 space-y-6">
                    <p className="text-sm text-slate-400">Last Updated: January 2026</p>

                    <p>
                        At SmartSafar, we take your privacy seriously. This policy outlines how we collect, use, and protect your personal information.
                    </p>

                    <h2 className="text-2xl font-bold text-slate-900">1. Information We Collect</h2>
                    <p>
                        We collect information necessary to provide our services, including:
                    </p>
                    <ul className="list-disc pl-6">
                        <li><strong>PNR Data:</strong> Used solely to fetch and display your journey status from railway systems.</li>
                        <li><strong>Location Data:</strong> Collected only when you use the "Live Train Status" feature to verify train position (GPS).</li>
                        <li><strong>Contact Info:</strong> Email and Phone Number for account creation and booking alerts.</li>
                    </ul>

                    <h2 className="text-2xl font-bold text-slate-900">2. How We Use Your Data</h2>
                    <p>
                        Your data is used to:
                        <ul className="list-disc pl-6 mt-2">
                            <li>Provide accurate predicting and tracking services.</li>
                            <li>Process ticket bookings and refunds.</li>
                            <li>Improve app performance and user experience.</li>
                        </ul>
                    </p>

                    <h2 className="text-2xl font-bold text-slate-900">3. Data Security</h2>
                    <p>
                        We use industry-standard AES-256 encryption to protect your data both in transit and at rest. We do not sell your personal data to third parties.
                    </p>
                </div>
            </div>
            <Footer />
        </div>
    );
}
