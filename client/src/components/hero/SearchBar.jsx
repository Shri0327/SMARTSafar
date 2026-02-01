import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const FEATURES = [
  {
    title: "Book Tickets",
    tagline: "Plan your journey in seconds.",
    desc:
      "Search trains, choose your preferred class, and reserve seats through a fast and secure booking flow designed for modern travel.",
    action: "Search Trains",
    path: "/trains/search",
    accent: "from-indigo-500 to-purple-600",
  },
  {
    title: "PNR Status",
    tagline: "Stay updated on your booking.",
    desc:
      "Instantly view your ticket status, passenger details, and journey information using your PNR number.",
    action: "Check PNR",
    path: "/trains/pnr",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    title: "Live Train",
    tagline: "Know where your train is.",
    desc:
      "Track real-time running status, current station, and delays with live train updates.",
    action: "Track Train",
    path: "/trains/live",
    accent: "from-sky-500 to-blue-600",
  },
  {
    title: "Dashboard",
    tagline: "Your travel hub.",
    desc:
      "Access all your bookings, journey history, and account details from one place.",
    action: "Open Dashboard",
    path: "/dashboard",
    accent: "from-pink-500 to-rose-600",
  },
  {
    title: "Smart Suggestions",
    tagline: "Travel smarter.",
    desc:
      "Personalized travel recommendations and alerts to help you find the best routes and timings. (Coming soon)",
    action: "Coming Soon",
    path: null,
    accent: "from-yellow-500 to-orange-600",
  },
];

export default function SearchBar() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto rotate (pauses on hover)
  useEffect(() => {
    if (paused) return;

    const timer = setInterval(() => {
      setActive((p) => (p + 1) % FEATURES.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [paused]);

  const f = FEATURES[active];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl
                 shadow-2xl p-6 md:p-8 overflow-hidden transition-all"
    >

      {/* Soft Color Glow */}
      <div
        className={`absolute -top-24 -right-24 w-72 h-72 rounded-full blur-[120px]
                    opacity-30 bg-gradient-to-r ${f.accent}`}
      />

      {/* Tabs */}
      <div className="flex gap-6 mb-6 border-b border-white/10 pb-2 relative z-10">
        {FEATURES.map((x, i) => (
          <button
            key={x.title}
            onClick={() => setActive(i)}
            className={`pb-2 text-xs md:text-sm font-bold uppercase tracking-wider transition-all
              ${
                i === active
                  ? "text-indigo-400 border-b-2 border-indigo-400"
                  : "text-slate-400 hover:text-white"
              }`}
          >
            {x.title}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 grid md:grid-cols-[1fr_auto] gap-10 items-center">

        {/* Left */}
        <div className="space-y-4 animate-fade-in">

          <div>
            <p className="text-sm uppercase tracking-widest text-slate-400">
              {f.tagline}
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-white mt-1">
              {f.title}
            </h2>
          </div>

          {/* Divider */}
          <div
            className={`w-20 h-1 rounded-full bg-gradient-to-r ${f.accent}`}
          />

          <p className="text-slate-300 max-w-xl leading-relaxed">
            {f.desc}
          </p>

        </div>

        {/* Right CTA */}
        <div>
          <button
            disabled={!f.path}
            onClick={() => f.path && navigate(f.path)}
            className={`px-8 py-4 rounded-xl font-bold text-white
              bg-gradient-to-r ${f.accent}
              shadow-lg shadow-black/40 transition-all
              hover:scale-105 active:scale-95
              ${!f.path && "opacity-50 cursor-not-allowed"}
            `}
          >
            {f.action}
          </button>
        </div>

      </div>

    </div>
  );
}


// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";

// const FEATURES = [
//   {
//     title: "Book Tickets",
//     desc: "Search trains & reserve seats",
//     steps: ["From → To", "Pick Train", "Pay"],
//     action: "Search Trains",
//     path: "/trains/search",
//     accent: "from-indigo-500 to-purple-600",
//     preview: "🚆"
//   },
//   {
//     title: "PNR Status",
//     desc: "Check ticket status instantly",
//     steps: ["Enter PNR", "View Status", "Details"],
//     action: "Check PNR",
//     path: "/trains/pnr",
//     accent: "from-emerald-500 to-teal-600",
//     preview: "🎫"
//   },
//   {
//     title: "Live Train",
//     desc: "Track running position",
//     steps: ["Train No", "Location", "Delay"],
//     action: "Track Train",
//     path: "/trains/live",
//     accent: "from-sky-500 to-blue-600",
//     preview: "📍"
//   },
//   {
//     title: "Dashboard",
//     desc: "Your bookings & history",
//     steps: ["Active", "Past", "Profile"],
//     action: "Open Dashboard",
//     path: "/dashboard",
//     accent: "from-pink-500 to-rose-600",
//     preview: "📊"
//   },
//   {
//     title: "Smart Suggestions",
//     desc: "AI based travel recommendations",
//     steps: ["Popular Routes", "Best Time", "Cheapest Day"],
//     action: "Coming Soon",
//     path: null,
//     accent: "from-yellow-500 to-orange-600",
//     preview: "🤖"
//   }
// ];

// export default function SearchBar() {
//   const navigate = useNavigate();
//   const [active, setActive] = useState(0);
//   const [progress, setProgress] = useState(0);

//   // Auto rotate + progress
//   useEffect(() => {
//     const interval = setInterval(() => {
//       setActive((p) => (p + 1) % FEATURES.length);
//       setProgress(0);
//     }, 5000);

//     const prog = setInterval(() => {
//       setProgress((p) => (p >= 100 ? 0 : p + 2));
//     }, 100);

//     return () => {
//       clearInterval(interval);
//       clearInterval(prog);
//     };
//   }, []);

//   const f = FEATURES[active];

//   return (
//     <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-6 md:p-8 overflow-hidden">

//       {/* Soft animated glow background */}
//       <div
//         className={`absolute -top-24 -right-24 w-72 h-72 rounded-full blur-[120px] opacity-30 bg-gradient-to-r ${f.accent}`}
//       />

//       {/* Tabs */}
//       <div className="flex gap-6 mb-6 border-b border-white/10 pb-2 relative z-10">
//         {FEATURES.map((x, i) => (
//           <button
//             key={x.title}
//             onClick={() => {
//               setActive(i);
//               setProgress(0);
//             }}
//             className={`pb-2 text-xs md:text-sm font-bold uppercase tracking-wider transition-all
//               ${
//                 i === active
//                   ? "text-indigo-400 border-b-2 border-indigo-400"
//                   : "text-slate-400 hover:text-white"
//               }`}
//           >
//             {x.title}
//           </button>
//         ))}
//       </div>

//       {/* Content */}
//       <div className="relative z-10 grid md:grid-cols-[1fr_auto] gap-10 items-center">

//         {/* LEFT */}
//         <div className="space-y-4 animate-fade-in">

//           <h2 className="text-3xl font-bold text-white">
//             {f.title}
//           </h2>

//           <p className="text-slate-400">
//             {f.desc}
//           </p>

//           {/* Steps */}
//           <div className="flex flex-wrap gap-3">
//             {f.steps.map((s, i) => (
//               <div
//                 key={i}
//                 className="px-4 py-2 rounded-full bg-white/5 border border-white/10
//                            text-slate-300 text-sm font-semibold"
//               >
//                 {s}
//               </div>
//             ))}
//           </div>

//           {/* CTA */}
//           <button
//             disabled={!f.path}
//             onClick={() => f.path && navigate(f.path)}
//             className={`mt-4 px-8 py-4 rounded-xl font-bold text-white
//               bg-gradient-to-r ${f.accent}
//               shadow-lg shadow-black/40 transition-all
//               hover:scale-105 active:scale-95
//               ${!f.path && "opacity-50 cursor-not-allowed"}
//             `}
//           >
//             {f.action}
//           </button>

//         </div>

//         {/* RIGHT – Preview Orb */}
//         <div className="relative flex items-center justify-center">

//           <div
//             className={`absolute w-40 h-40 rounded-full blur-2xl opacity-50 bg-gradient-to-r ${f.accent}`}
//           />

//           <div
//             className="relative w-32 h-32 rounded-full bg-slate-900/80 border border-white/10
//                        flex items-center justify-center text-5xl
//                        shadow-xl animate-pulse"
//           >
//             {f.preview}
//           </div>

//         </div>

//       </div>

//       {/* Progress Bar */}
//       <div className="mt-6 h-1 bg-white/10 rounded-full overflow-hidden">
//         <div
//           className="h-full bg-indigo-400 transition-all"
//           style={{ width: `${progress}%` }}
//         />
//       </div>

//       {/* Teasers */}
//       <div className="flex flex-wrap gap-4 mt-6 text-xs text-slate-400">
//         {["Coach Maps", "Platform Finder", "Auto Refunds", "Smart Alerts"].map((t) => (
//           <div
//             key={t}
//             className="px-3 py-1 rounded-full bg-white/5 border border-white/10"
//           >
//             {t}
//           </div>
//         ))}
//       </div>

//     </div>
//   );
// }

