import Register from "./Register";
import Login from "./Login";
import PageLayout from "../components/layout/PageLayout";

export default function Auth() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-900 text-white selection:bg-brand-500/30">
      {/* Animated Background Mesh - Copied from PageLayout since Auth might not use standard Navbar sometimes, but here we keep consistency */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-600/20 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
        <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[100px] animate-float" />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
          {/* Login */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8 md:p-12 transition-all hover:bg-white/10 duration-500">
            <h2 className="text-3xl font-display font-bold text-white mb-8 text-center">Login</h2>
            <Login />
          </div>

          {/* Register */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8 md:p-12 transition-all hover:bg-white/10 duration-500 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-600/10 to-purple-600/10 pointer-events-none" />
            <h2 className="text-3xl font-display font-bold text-white mb-8 text-center">Register</h2>
            <Register />
          </div>
        </div>

        {/* TC Login Link */}
        <div className="absolute bottom-8 text-center w-full z-20">
          <a
            href="/tc/login"
            className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all font-medium text-sm backdrop-blur-md group"
          >
            <svg
              className="w-4 h-4 text-indigo-400 group-hover:text-indigo-300 transition-colors"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11.536 19.464a1.5 1.5 0 01-2.122 0l-.343-.343+1.414-1.414a1.5 1.5 0 000-2.122l-1.414-1.414a1.5 1.5 0 00-2.122 0l-.343-.343L12 11.293a6 6 0 015 5.707z" />
            </svg>
            Ticket Collector Access
          </a>
        </div>
      </div>
    </div>
  );
}
