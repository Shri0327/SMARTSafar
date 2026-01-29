import { loginUser } from "../api/auth.api";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login({ onRegisterClick }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setLoading(true);
      const res = await loginUser({ identifier, password });
      localStorage.setItem("token", res.data.token);
      // Removed alert for smoother UX
      navigate("/");
    } catch (err) {
      console.log("LOGIN ERROR", err);
      // Use a toast ideally, but simple alert for now if needed, or just error state
      alert("Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white font-display">
            Welcome Back
          </h1>
          <p className="text-slate-400">
            Sign in to continue your journey
          </p>
        </div>

        <div className="space-y-4">
          <div className="group">
            <label className="block text-xs font-semibold text-brand-200 uppercase tracking-wider mb-2">
              Email or Phone
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="john@example.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full bg-slate-800/50 border border-white/10 text-white rounded-xl px-4 py-3 pl-11 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all placeholder:text-slate-600 group-hover:bg-slate-800/70"
              />
              <svg className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>

          <div className="group">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-brand-200 uppercase tracking-wider">
                Password
              </label>
            </div>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-800/50 border border-white/10 text-white rounded-xl px-4 py-3 pl-11 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all placeholder:text-slate-600 group-hover:bg-slate-800/70"
              />
              <svg className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg transform active:scale-[0.98]
              ${loading
                ? "bg-slate-700 cursor-not-allowed text-slate-400"
                : "bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-brand-500/25"
              }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : "Secure Login"}
          </button>
        </div>

        <div className="pt-4 text-center">
          <p className="text-slate-400 text-sm">
            Not a member yet?{" "}
            <button
              onClick={onRegisterClick}
              className="text-white font-bold hover:text-brand-300 transition-colors uppercase tracking-wide text-xs"
            >
              Start Registration
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
