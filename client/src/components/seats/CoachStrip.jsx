export default function CoachStrip({ coaches = [], selectedCoach, onSelect }) {
  if (!coaches?.length) return null;

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex items-center gap-2 min-w-max py-2">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">
          Coach
        </span>
        {coaches.map((c) => {
          const active = String(c) === String(selectedCoach);
          return (
            <button
              key={c}
              onClick={() => onSelect?.(c)}
              className={[
                "px-4 py-2 rounded-xl text-sm font-bold border transition-all",
                active
                  ? "bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/20"
                  : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800",
              ].join(" ")}
            >
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}
