function berthTypeFromNumber(n) {
  const r = (n - 1) % 8;
  if (r === 0 || r === 3) return "LOWER";
  if (r === 1 || r === 4) return "MIDDLE";
  if (r === 2 || r === 5) return "UPPER";
  if (r === 6) return "S-LOWER";
  return "S-UPPER";
}

function typeColor(type) {
  if (type === "LOWER" || type === "S-LOWER") return "text-emerald-500";
  if (type === "UPPER" || type === "S-UPPER") return "text-blue-400";
  return "text-rose-400"; // MIDDLE
}

function SeatBox({ n, type, status, onClick, readonly }) {
  const base =
    "w-16 h-14 rounded-lg border flex flex-col items-center justify-center text-sm font-bold";
  const cls =
    status === "selected"
      ? "bg-indigo-500/20 border-indigo-400 text-white"
      : status === "booked"
        ? "bg-slate-900/50 border-slate-700 text-slate-500 cursor-not-allowed"
        : "bg-white/5 border-white/10 text-slate-100 hover:bg-white/10";

  return (
    <button
      disabled={readonly || status === "booked"}
      onClick={() => onClick?.(n)}
      className={`${base} ${cls}`}
      title={`${n} - ${type}`}
    >
      <div>{n}</div>
      <div className={`text-[10px] font-semibold ${typeColor(type)}`}>
        {type}
      </div>
    </button>
  );
}

function Toilet() {
  return (
    <div className="w-16 h-44 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center">
      <div className="text-xs font-bold text-slate-500 [writing-mode:vertical-rl] rotate-180">
        TOILET
      </div>
    </div>
  );
}

/**
 * 3-tier layout used for SL + 3A.
 * Props:
 * - seatNumbers: number[]
 * - bookedSet: Set<number>
 * - selectedSet: Set<number>
 * - onToggle: (seatNo:number)=>void
 * - readonly: boolean
 */
export default function SeatMap3Tier({
  seatNumbers = [],
  bookedSet = new Set(),
  selectedSet = new Set(),
  onToggle,
  readonly = false,
}) {
  if (!seatNumbers.length) return null;

  const statusOf = (n) =>
    selectedSet.has(n) ? "selected" : bookedSet.has(n) ? "booked" : "available";

  const sorted = [...seatNumbers].sort((a, b) => a - b);

  // Each bay = 8 berths
  const bays = [];
  for (let i = 0; i < sorted.length; i += 8) {
    const bay = sorted.slice(i, i + 8);
    if (bay.length) bays.push(bay);
  }

  const baySlots = (bay) => {
    const get = (idx) => bay[idx] ?? null;
    const a0 = get(0), a1 = get(1), a2 = get(2), a3 = get(3),
      a4 = get(4), a5 = get(5), a6 = get(6), a7 = get(7);

    return {
      mainLeft: [a2, a1, a0],   // U, M, L
      mainRight: [a5, a4, a3],  // U, M, L
      sideTop: [a7, a6],        // S-U, S-L
    };
  };

  return (
    <div className="bg-white/5 rounded-2xl border border-white/10 p-5 shadow-sm overflow-x-auto">
      <div className="min-w-[1100px]">
        <div className="flex justify-between items-stretch gap-6">
          <Toilet />

          <div className="flex-1">
            {/* Side berths */}
            <div className="flex items-center justify-between gap-6 mb-6">
              {bays.map((bay, idx) => {
                const { sideTop } = baySlots(bay);
                return (
                  <div key={idx} className="flex gap-3">
                    {sideTop.map((n) => {
                      if (!n) return null;
                      const type = berthTypeFromNumber(n);
                      return (
                        <SeatBox
                          key={n}
                          n={n}
                          type={type}
                          status={statusOf(n)}
                          onClick={(num) => onToggle?.(num)}
                          readonly={readonly}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Corridor */}
            <div className="flex items-center justify-center mb-6">
              <div className="text-slate-500 tracking-[0.6em] font-bold">
                CORRIDOR
              </div>
            </div>

            {/* Main berths */}
            <div className="flex items-start justify-between gap-6">
              {bays.map((bay, idx) => {
                const { mainLeft, mainRight } = baySlots(bay);
                return (
                  <div
                    key={idx}
                    className="flex gap-4 bg-white/5 rounded-xl p-3 border border-white/10"
                  >
                    <div className="flex flex-col gap-2">
                      {mainLeft.map((n) =>
                        n ? (
                          <SeatBox
                            key={n}
                            n={n}
                            type={berthTypeFromNumber(n)}
                            status={statusOf(n)}
                            onClick={(num) => onToggle?.(num)}
                            readonly={readonly}
                          />
                        ) : null,
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      {mainRight.map((n) =>
                        n ? (
                          <SeatBox
                            key={n}
                            n={n}
                            type={berthTypeFromNumber(n)}
                            status={statusOf(n)}
                            onClick={(num) => onToggle?.(num)}
                            readonly={readonly}
                          />
                        ) : null,
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Toilet />
        </div>
      </div>
    </div>
  );
}
