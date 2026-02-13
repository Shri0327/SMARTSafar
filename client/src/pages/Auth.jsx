import { useState } from "react";
import Register from "./Register";
import Login from "./Login";

export default function Auth() {
  const [view, setView] = useState("login"); // 'login' | 'register'

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-900 text-white selection:bg-brand-500/30">
      {/* Animated Background Mesh */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-600/20 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
        <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[100px] animate-float" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">

        {/* Brand Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
            SMARTSafar
          </h1>
        </div>

        <div className="w-full max-w-md">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 p-8 md:p-10 transition-all duration-500 overflow-hidden relative">
            {/* Background Gradient for Card */}
            <div className={`absolute inset-0 bg-gradient-to-br transition-opacity duration-1000 pointer-events-none ${view === 'login' ? 'from-brand-600/5 to-transparent' : 'from-purple-600/5 to-transparent'}`} />

            {view === "login" ? (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <Login onRegisterClick={() => setView("register")} />
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                <Register onLoginClick={() => setView("login")} />
              </div>
            )}
          </div>
        </div>

        {/* TC Login Link */}
        <div className="mt-8 text-center w-full z-20">
          <a
            href="/tc/login"
            className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-slate-800/50 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all font-medium text-xs tracking-wider backdrop-blur-md group"
          >
            <svg
              className="w-4 h-4 text-indigo-500 group-hover:text-indigo-400 transition-colors"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11.536 19.464a1.5 1.5 0 01-2.122 0l-.343-.343+1.414-1.414a1.5 1.5 0 000-2.122l-1.414-1.414a1.5 1.5 0 00-2.122 0l-.343-.343L12 11.293a6 6 0 015 5.707z" />
            </svg>
            TC / STAFF ACCESS
          </a>
        </div>
      </div>
    </div>
  );
}
