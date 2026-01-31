import { useState } from 'react';
import { Link } from 'react-router-dom';
import LegalModal from './LegalModal';

const TrainIcon = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="16" height="16" x="4" y="3" rx="2" /><path d="M4 11h16" /><path d="M12 3v8" /><path d="m8 19-2 3" /><path d="m18 22-2-3" /><path d="M8 15h0" /><path d="M16 15h0" /></svg>);

const LEGAL_CONTENT = {
    about: {
        title: "About SmartSafar",
        content: (
            <div className="space-y-8">
                <div className="bg-brand-500/10 p-6 rounded-2xl border border-brand-500/20">
                    <p className="text-lg text-slate-300 leading-relaxed font-light">
                        SmartSafar is a fresh, cutting-edge project born just a month ago from a simple observation: <span className="text-brand-400 font-bold">Indian Railway travel needs an upgrade.</span> We are combining modern technology with user-centric design to simplify your journey.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4 text-blue-400">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <h4 className="font-bold text-white mb-2">Lightning Fast</h4>
                        <p className="text-sm text-slate-400">Instant PNR status and live tracking powered by optimized algorithms.</p>
                    </div>
                    <div className="p-5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
                        <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mb-4 text-green-400">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <h4 className="font-bold text-white mb-2">Verified Data</h4>
                        <p className="text-sm text-slate-400">Direct integration with railway systems for accuracy you can trust.</p>
                    </div>
                </div>

                <div className="p-6 bg-slate-800/50 border border-white/5 rounded-2xl text-center">
                    <h3 className="text-white font-bold text-xl mb-2">Our Mission</h3>
                    <p className="text-slate-400">To make every train journey in India predictable, safe, and stress-free.</p>
                </div>
            </div>
        )
    },
    privacy: {
        title: "Privacy Policy",
        content: (
            <div className="space-y-6">
                <p className="text-slate-300">Your privacy is non-negotiable. Here's exactly how we handle your data:</p>

                <div className="space-y-4">
                    <div className="flex items-start gap-4 p-4 bg-white/5 border border-white/5 rounded-xl">
                        <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400 mt-1">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                        </div>
                        <div>
                            <h4 className="font-bold text-white">PNR & Journey Data</h4>
                            <p className="text-sm text-slate-400 mt-1">We fetch this strictly to show your status. We do not store your travel history permanently.</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4 p-4 bg-white/5 border border-white/5 rounded-xl">
                        <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400 mt-1">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        </div>
                        <div>
                            <h4 className="font-bold text-white">Location Services</h4>
                            <p className="text-sm text-slate-400 mt-1">Only accessed when you actively use "Live Status". Never tracked in background.</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4 p-4 bg-white/5 border border-white/5 rounded-xl">
                        <div className="p-2 bg-teal-500/20 rounded-lg text-teal-400 mt-1">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        </div>
                        <div>
                            <h4 className="font-bold text-white">Industrial Security</h4>
                            <p className="text-sm text-slate-400 mt-1">AES-256 Encryption ensures your personal details never leak.</p>
                        </div>
                    </div>
                </div>
            </div>
        )
    },
    terms: {
        title: "Terms & Conditions",
        content: (
            <div className="space-y-6 text-slate-300">
                <div className="border-l-4 border-brand-500 pl-4 py-2 bg-brand-500/10">
                    <p className="font-medium text-brand-200">By using SmartSafar, you agree to the following terms.</p>
                </div>

                <div className="grid gap-6">
                    <section>
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-slate-500"></span> Service Scope
                        </h4>
                        <p className="text-sm text-slate-400 ml-4">SmartSafar is an information aggregator. We do not operate trains. All schedules and statuses are sourced from Railway Authorities.</p>
                    </section>

                    <section>
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-slate-500"></span> Liability
                        </h4>
                        <p className="text-sm text-slate-400 ml-4">We are not responsible for:</p>
                        <ul className="list-disc list-inside text-sm text-slate-400 ml-4 mt-1 space-y-1">
                            <li>Train cancellations or delays</li>
                            <li>Platform number changes</li>
                            <li>Data discrepancies from upstream sources</li>
                        </ul>
                    </section>

                    <section>
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-slate-500"></span> Payments
                        </h4>
                        <p className="text-sm text-slate-400 ml-4">Refunds are processed according to Indian Railways policies. Typically 5-7 business days.</p>
                    </section>
                </div>
            </div>
        )
    }
};

export default function Footer() {
    const [activeModal, setActiveModal] = useState(null);

    const openModal = (type) => setActiveModal(type);
    const closeModal = () => setActiveModal(null);

    return (
        <>
            <footer className="bg-slate-900 border-t border-white/10 pt-16 pb-8 relative overflow-hidden">
                {/* Background Glows */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-[128px] pointer-events-none -translate-y-1/2" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[128px] pointer-events-none translate-y-1/2" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                        <div className="col-span-1 md:col-span-1">
                            <Link to="/" className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-brand-600 rounded-lg">
                                    <TrainIcon className="h-6 w-6 text-white" />
                                </div>
                                <span className="font-display font-bold text-2xl text-white">Smart<span className="text-brand-400">Safar</span></span>
                            </Link>
                            <p className="text-slate-400 text-sm leading-relaxed mb-6">
                                Revolutionizing train travel in India with smart features, live tracking, and seamless booking experiences.
                            </p>

                        </div>

                        <div>
                            <h4 className="font-bold text-white mb-6">Features</h4>
                            <ul className="space-y-4 text-sm text-slate-400">
                                <li><Link to="/trains/live" className="hover:text-brand-400 transition-colors">Live Status</Link></li>
                                <li><Link to="/trains/pnr" className="hover:text-brand-400 transition-colors">PNR Status</Link></li>
                                <li><Link to="/trains/seats" className="hover:text-brand-400 transition-colors">Seat Availability</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold text-white mb-6">Company</h4>
                            <ul className="space-y-4 text-sm text-slate-400">
                                <li><button onClick={() => openModal('about')} className="hover:text-brand-400 transition-colors text-left">About Us</button></li>
                                <li><button onClick={() => openModal('privacy')} className="hover:text-brand-400 transition-colors text-left">Privacy Policy</button></li>
                                <li><button onClick={() => openModal('terms')} className="hover:text-brand-400 transition-colors text-left">Terms of Service</button></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold text-white mb-6">Stay Updated</h4>
                            <p className="text-slate-400 text-sm mb-4">Subscribe to our newsletter for the latest travel tips.</p>
                            <div className="flex gap-2">
                                <input type="email" placeholder="Enter email" className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 w-full" />
                                <button className="bg-brand-600 hover:bg-brand-500 text-white p-2 rounded-lg transition-colors">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-white/5 pt-8 text-center text-slate-500 text-sm">
                        <p>&copy; {new Date().getFullYear()} SmartSafar. All rights reserved.</p>
                    </div>
                </div>
            </footer>

            <LegalModal
                isOpen={!!activeModal}
                onClose={closeModal}
                title={activeModal ? LEGAL_CONTENT[activeModal].title : ''}
                content={activeModal ? LEGAL_CONTENT[activeModal].content : null}
            />
        </>
    );
}
