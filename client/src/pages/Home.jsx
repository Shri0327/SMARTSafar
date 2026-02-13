import Navbar from "../components/Navbar";
import Hero from "../components/hero/Hero";
import Features from "../components/Features";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <div className="bg-slate-50 min-h-screen selection:bg-brand-500 selection:text-white">
      <Navbar />
      <Hero />
      <Features />
      <Footer />
    </div>
  );
}
