/**
 * Horizontal "current station" progress bar.
 *
 * Expects the response shape from /scrape/train/:trainNo (ConfirmTkt scrape):
 * [{ station, is_current, status, delay_text, arrival, departure, ... }]
 */
function normalizeName(v) {
  return String(v || "")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .trim();
}

function findStationIndex(stations, targetName) {
  const t = normalizeName(targetName);
  if (!t) return -1;

  // Prefer exact match.
  const exact = stations.findIndex((s) => normalizeName(s?.station) === t);
  if (exact !== -1) return exact;

  // Fallback: contains match either direction (handles "JN" etc.)
  return stations.findIndex((s) => {
    const sn = normalizeName(s?.station);
    return sn.includes(t) || t.includes(sn);
  });
}

export default function TrainRouteProgress({
  stations = [],
  trainNo,
  lastUpdatedText,
  fromStationName,
  toStationName,
}) {
  if (!stations?.length) return null;

  const globalCurrentIdx = stations.findIndex((s) => s?.is_current);
  const fromIdx = findStationIndex(stations, fromStationName);
  const toIdx = findStationIndex(stations, toStationName);

  const canSlice = fromIdx !== -1 && toIdx !== -1;
  const lo = canSlice ? Math.min(fromIdx, toIdx) : 0;
  const hi = canSlice ? Math.max(fromIdx, toIdx) : stations.length - 1;
  const segmentStations = stations.slice(lo, hi + 1);

  // Progress within the segment:
  // - before segment: -1
  // - within segment: 0..len-1
  // - after segment: len (segment fully completed)
  let progressIdx = null;
  if (globalCurrentIdx !== -1) {
    if (globalCurrentIdx < lo) progressIdx = -1;
    else if (globalCurrentIdx > hi) progressIdx = segmentStations.length;
    else progressIdx = globalCurrentIdx - lo;
  }

  const isWithinSegment =
    globalCurrentIdx !== -1 && globalCurrentIdx >= lo && globalCurrentIdx <= hi;

  const currentStationLabel =
    globalCurrentIdx === -1 ? null : stations[globalCurrentIdx]?.station;

  const segmentStatusText = (() => {
    if (globalCurrentIdx === -1) return null;
    if (!canSlice) return null;
    if (globalCurrentIdx < lo) return "(before your boarding station)";
    if (globalCurrentIdx > hi) return "(already passed your destination)";
    return "(on your route)";
  })();

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider font-bold text-indigo-300">
            Live
          </span>
          <span className="text-xs text-slate-400">
            Train <span className="font-mono text-slate-200">#{trainNo}</span>
          </span>
        </div>

        {lastUpdatedText && (
          <span className="text-[11px] text-slate-500">{lastUpdatedText}</span>
        )}
      </div>

      {globalCurrentIdx === -1 ? (
        <div className="mt-3 text-sm text-slate-400">
          Live running station not available right now (train may not have
          started / site didn’t mark current stop).
        </div>
      ) : (
        <>
          <div className="mt-3 text-sm">
            <span className="text-slate-400">Current:</span>{" "}
            <span className="font-semibold text-white">
              {currentStationLabel}
            </span>
            {segmentStatusText && (
              <span className="text-slate-500"> {segmentStatusText}</span>
            )}
            <span className="text-slate-500"> • </span>
            <span
              className={
                stations[globalCurrentIdx]?.status === "delayed"
                  ? "text-amber-300 font-semibold"
                  : "text-emerald-300 font-semibold"
              }
            >
              {stations[globalCurrentIdx]?.delay_text || "Right Time"}
            </span>
          </div>

          {canSlice && (
            <div className="mt-1 text-[11px] text-slate-500">
              Showing route segment:{" "}
              <span className="text-slate-300 font-semibold">
                {fromStationName}
              </span>{" "}
              →{" "}
              <span className="text-slate-300 font-semibold">
                {toStationName}
              </span>
            </div>
          )}

          <div className="mt-4 overflow-x-auto">
            <div className="min-w-[900px] flex items-center">
              {segmentStations.map((s, i) => {
                const isDone =
                  progressIdx !== null && progressIdx >= 0 && i < progressIdx;
                const isNow =
                  progressIdx !== null && isWithinSegment && i === progressIdx;

                return (
                  <div key={`${s.station}-${i}`} className="flex items-center">
                    {/* Dot */}
                    <div
                      className={[
                        "w-3.5 h-3.5 rounded-full border",
                        isNow
                          ? "bg-indigo-500 border-indigo-300 shadow shadow-indigo-500/30"
                          : isDone
                            ? "bg-emerald-500/80 border-emerald-300/60"
                            : "bg-slate-900 border-slate-700",
                      ].join(" ")}
                      title={s.station}
                    />

                    {/* Label */}
                    <div className="mx-3 w-[170px]">
                      <div
                        className={[
                          "text-xs font-semibold truncate",
                          isNow
                            ? "text-white"
                            : isDone
                              ? "text-slate-200"
                              : "text-slate-500",
                        ].join(" ")}
                        title={s.station}
                      >
                        {s.station}
                      </div>
                      <div className="text-[10px] text-slate-600 truncate">
                        {s.arrival ? `Arr ${s.arrival}` : "—"} •{" "}
                        {s.departure ? `Dep ${s.departure}` : "—"}
                      </div>
                    </div>

                    {/* Line */}
                    {i !== segmentStations.length - 1 && (
                      <div
                        className={[
                          "h-[2px] w-12",
                          isDone ? "bg-emerald-500/70" : "bg-slate-700",
                        ].join(" ")}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// TrainRouteProgress.propTypes = {
//   stations: PropTypes.array,
//   trainNo: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
//   lastUpdatedText: PropTypes.string,
//   fromStationName: PropTypes.string,
//   toStationName: PropTypes.string,
// };
