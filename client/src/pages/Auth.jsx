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
      </div>
    </div>
  );
}
