export default function TrainTimeline({ data }) {
  // ✅ TRUE current station from backend
  const currentIndex = data.stations.findIndex(
    (s) => s.is_current === true
  );

  return (
    <div className="max-w-[980px] mx-auto my-10 px-4 font-sans">
      <h2 className="text-center mb-8 text-2xl font-bold text-gray-800">
        🚆 Train {data.train_no} – Live Running Status
      </h2>

      <div className="flex flex-col gap-3.5">
        {data.stations.map((s, idx) => {
          let state = "upcoming";

          if (currentIndex !== -1) {
            if (idx < currentIndex) state = "past";
            if (idx === currentIndex) state = "current";
          }

          // State-specific styles
          const dotColor =
            state === "past"
              ? "bg-[#2e7d32]"
              : state === "current"
                ? "bg-[#1976d2] shadow-[0_0_0_6px_rgba(25,118,210,0.15)]"
                : "bg-[#999]"; // upcoming

          const lineColor =
            state === "past" ? "bg-[#2e7d32]" : "bg-[#ddd]";

          const cardStyles =
            state === "current"
              ? "translate-x-1 shadow-[0_6px_20px_rgba(0,0,0,0.12)]"
              : state === "upcoming"
                ? "opacity-85"
                : "";

          return (
            <div className={`flex gap-4 ${state}`} key={idx}>
              {/* LEFT RAIL */}
              <div className="relative w-[22px] flex justify-center">
                <span className={`w-2.5 h-2.5 rounded-full mt-1.5 z-[2] ${dotColor}`} />
                {idx !== data.stations.length - 1 && (
                  <span className={`absolute top-[18px] -bottom-[18px] w-0.5 ${lineColor}`} />
                )}
              </div>

              {/* CONTENT */}
              <div
                className={`flex-1 bg-white rounded-[10px] p-[14px] px-4 shadow-[0_4px_14px_rgba(0,0,0,0.06)] transition-all duration-200 ease-out ${cardStyles}`}
              >
                <div className="flex justify-between items-baseline">
                  <div className="font-semibold text-[15px] {text-gray-900}">
                    {s.station}
                  </div>
                  <div className="text-[13px] text-[#777]">
                    {s.day}, {s.date}
                  </div>
                </div>

                <div className="mt-1.5 flex gap-[18px] text-sm text-gray-600">
                  <span>Arr: {s.arrival ?? "--"}</span>
                  <span>Dep: {s.departure ?? "--"}</span>
                </div>

                {s.status === "delayed" && (
                  <div className="mt-1.5 text-[13px] text-[#d32f2f] font-medium">
                    {s.delay_text}
                  </div>
                )}

                {s.status === "ontime" && (
                  <div className="mt-1.5 text-[13px] text-[#2e7d32] font-medium">
                    Right Time
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
