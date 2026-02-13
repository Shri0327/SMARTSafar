import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function Terms() {
    return (
        <div className="bg-slate-50 min-h-screen">
            <Navbar />
            <div className="pt-32 pb-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-8">Terms & Conditions</h1>

                <div className="prose prose-lg prose-slate text-slate-600 space-y-6">
                    <p className="text-sm text-slate-400">Last Updated: January 2026</p>

                    <h2 className="text-2xl font-bold text-slate-900">1. Acceptance of Terms</h2>
                    <p>
                        By accessing or using the SmartSafar application ("Service"), you agree to be bound by these Terms and Conditions. If you disagree with any part of the terms, you may not access the Service.
                    </p>

                    <h2 className="text-2xl font-bold text-slate-900">2. Use of Service</h2>
                    <p>
                        SmartSafar acts as a third-party interface for railway information. We are not the official operator of the trains.
                    </p>
                    <ul className="list-disc pl-6">
                        <li>You agree to use this app only for lawful purposes.</li>
                        <li>You must not use the app to spam or scrape data.</li>
                    </ul>

                    <h2 className="text-2xl font-bold text-slate-900">3. Disclaimer of Liability</h2>
                    <p>
                        Train schedules, PNR status, and seat availability are subject to change by the Railway Authorities. SmartSafar is not liable for:
                    </p>
                    <ul className="list-disc pl-6">
                        <li>Train delays or cancellations.</li>
                        <li>Incorrect data provided by upstream railway APIs.</li>
                        <li>Financial losses due to booking failures on third-party gateways.</li>
                    </ul>

                    <h2 className="text-2xl font-bold text-slate-900">4. Booking & Refunds</h2>
                    <p>
                        Bookings made through SmartSafar are subject to the cancellation policy of the Indian Railways. Refunds are processed to the original payment method within 5-7 business days.
                    </p>
                </div>
            </div>
            <Footer />
        </div>
    );
}
