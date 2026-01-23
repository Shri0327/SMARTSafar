import "./TrainTimeline.css";

export default function TrainTimeline({ data }) {
  // ✅ TRUE current station from backend
  const currentIndex = data.stations.findIndex(
    (s) => s.is_current === true
  );

  return (
    <div className="timeline-container">
      <h2 className="title">
        🚆 Train {data.train_no} – Live Running Status
      </h2>

      <div className="timeline">
        {data.stations.map((s, idx) => {
          let state = "upcoming";

          if (currentIndex !== -1) {
            if (idx < currentIndex) state = "past";
            if (idx === currentIndex) state = "current";
          }

          return (
            <div className={`timeline-item ${state}`} key={idx}>
              {/* LEFT RAIL */}
              <div className="rail-col">
                <span className="dot" />
                {idx !== data.stations.length - 1 && (
                  <span className="rail-line" />
                )}
              </div>

              {/* CONTENT */}
              <div className="card">
                <div className="card-top">
                  <div className="station">
                    {s.station}
                  </div>
                  <div className="date">
                    {s.day}, {s.date}
                  </div>
                </div>

                <div className="times">
                  <span>Arr: {s.arrival ?? "--"}</span>
                  <span>Dep: {s.departure ?? "--"}</span>
                </div>

                {s.status === "delayed" && (
                  <div className="delay">
                    {s.delay_text}
                  </div>
                )}

                {s.status === "ontime" && (
                  <div className="ontime">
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
