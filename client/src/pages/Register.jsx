import { registerUser } from "../api/auth.api";
import { useState } from "react";

export default function Register({ onLoginClick }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    try {
      setLoading(true);
      await registerUser({ name, email, phone, password });
      alert("Registration successful! Please login.");
      // Ideally auto-switch to login view here or login automatically
      onLoginClick();
    } catch (error) {
      console.error(error);
      alert("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white font-display">
            Create Account
          </h1>
          <p className="text-slate-400">
            Join the smart way to travel
          </p>
        </div>

        <div className="space-y-4">
          <div className="group">
            <label className="block text-xs font-semibold text-brand-200 uppercase tracking-wider mb-2">Full Name</label>
            <input
              type="text"
              placeholder="Aditya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all placeholder:text-slate-600 group-hover:bg-slate-800/70"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="group">
              <label className="block text-xs font-semibold text-brand-200 uppercase tracking-wider mb-2">Email</label>
              <input
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-800/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all placeholder:text-slate-600"
              />
            </div>
            <div className="group">
              <label className="block text-xs font-semibold text-brand-200 uppercase tracking-wider mb-2">Phone</label>
              <input
                type="tel"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-800/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all placeholder:text-slate-600"
              />
            </div>
          </div>

          <div className="group">
            <label className="block text-xs font-semibold text-brand-200 uppercase tracking-wider mb-2">Password</label>
            <input
              type="password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-800/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all placeholder:text-slate-600"
            />
          </div>

          <button
            onClick={handleRegister}
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg transform active:scale-[0.98] mt-2
              ${loading
                ? "bg-slate-700 cursor-not-allowed text-slate-400"
                : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-purple-500/25"
              }`}
          >
            {loading ? "Creating Account..." : "Start Journey"}
          </button>
        </div>

        <div className="pt-4 text-center">
          <p className="text-slate-400 text-sm">
            Already have an account?{" "}
            <button
              onClick={onLoginClick}
              className="text-white font-bold hover:text-purple-300 transition-colors uppercase tracking-wide text-xs"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
