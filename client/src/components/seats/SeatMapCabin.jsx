function Toilet() {
  return (
    <div className="w-16 h-44 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center">
      <div className="text-xs font-bold text-slate-500 [writing-mode:vertical-rl] rotate-180">
        TOILET
      </div>
    </div>
  );
}

function SeatBox({ n, type, status, onClick, readonly }) {
  const base =
    "w-20 h-20 rounded-xl border flex flex-col items-center justify-center text-base font-bold";
  const cls =
    status === "selected"
      ? "bg-indigo-500/20 border-indigo-400 text-white"
      : status === "booked"
        ? "bg-slate-900/50 border-slate-700 text-slate-500 cursor-not-allowed"
        : "bg-white/5 border-white/10 text-slate-100 hover:bg-white/10";

  const typeCls = type === "LOWER" ? "text-emerald-500" : "text-blue-400";

  return (
    <button
      disabled={readonly || status === "booked"}
      onClick={() => onClick?.(n)}
      className={`${base} ${cls}`}
      title={`${n} - ${type}`}
    >
      <div>{n}</div>
      <div className={`text-[10px] font-semibold ${typeCls}`}>{type}</div>
    </button>
  );
}

/**
 * Cabin view for 1A/2A screenshot-like view.
 * odd = LOWER, even = UPPER
 */
export default function SeatMapCabin({
  seatNumbers = [],
  bookedSet = new Set(),
  selectedSet = new Set(),
  onToggle,
  readonly = false,
  cabinSize = 4,
  showCabinLabels = true,
}) {
  if (!seatNumbers.length) return null;

  const sorted = [...seatNumbers].sort((a, b) => a - b);
  const lower = sorted.filter((n) => n % 2 === 1);
  const upper = sorted.filter((n) => n % 2 === 0);

  const statusOf = (n) =>
    selectedSet.has(n) ? "selected" : bookedSet.has(n) ? "booked" : "available";

  const lowersPerCabin = Math.ceil(cabinSize / 2);
  const uppersPerCabin = Math.max(1, Math.floor(cabinSize / 2));

  const cabinCount = Math.max(
    Math.ceil(lower.length / lowersPerCabin),
    Math.ceil(upper.length / uppersPerCabin),
  );

  const cabins = Array.from({ length: cabinCount }, (_, i) => {
    const l = lower.slice(i * lowersPerCabin, (i + 1) * lowersPerCabin);
    const u = upper.slice(i * uppersPerCabin, (i + 1) * uppersPerCabin);
    return { l, u, label: `CABIN-${String.fromCharCode(65 + i)}` };
  });

  return (
    <div className="bg-white/5 rounded-2xl border border-white/10 p-5 shadow-sm overflow-x-auto">
      <div className="min-w-[1100px]">
        <div className="flex items-center justify-center mb-6">
          <div className="text-slate-500 tracking-[0.6em] font-bold">
            CORRIDOR
          </div>
        </div>

        <div className="flex justify-between items-stretch gap-6">
          <div className="flex flex-col gap-6">
            <Toilet />
            <Toilet />
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between gap-6 mb-8">
              {cabins.map((c, idx) => (
                <div key={`U-${idx}`} className="flex items-center gap-4">
                  <div className="flex gap-3">
                    {c.u.map((n) => (
                      <SeatBox
                        key={n}
                        n={n}
                        type="UPPER"
                        status={statusOf(n)}
                        onClick={(num) => onToggle?.(num)}
                        readonly={readonly}
                      />
                    ))}
                  </div>

                  {showCabinLabels && (
                    <div className="text-[11px] font-bold text-slate-500 [writing-mode:vertical-rl] rotate-180">
                      {c.label}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-start justify-between gap-6">
              {cabins.map((c, idx) => (
                <div key={`L-${idx}`} className="flex items-center gap-4">
                  <div className="flex gap-3">
                    {c.l.map((n) => (
                      <SeatBox
                        key={n}
                        n={n}
                        type="LOWER"
                        status={statusOf(n)}
                        onClick={(num) => onToggle?.(num)}
                        readonly={readonly}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <Toilet />
            <Toilet />
          </div>
        </div>
      </div>
    </div>
  );
}
