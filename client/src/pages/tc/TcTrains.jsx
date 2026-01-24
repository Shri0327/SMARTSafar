import { useState } from "react";
import PageLayout from "../../components/layout/PageLayout";

export default function TcTrains() {
  const [trainId, setTrainId] = useState("");
  const [journeyDate, setJourneyDate] = useState("");

  return (
    <PageLayout title="TC Panel – Select Train">
      <div className="max-w-xl mx-auto bg-white/5 p-8 rounded-3xl space-y-6">

        <input
          type="text"
          placeholder="Train ID"
          value={trainId}
          onChange={(e) => setTrainId(e.target.value)}
          className="w-full p-4 rounded-xl bg-slate-800/50 text-white"
        />

        <input
          type="date"
          value={journeyDate}
          onChange={(e) => setJourneyDate(e.target.value)}
          className="w-full p-4 rounded-xl bg-slate-800/50 text-white"
        />

        <div className="flex gap-4">
          <a
            href={`/tc/train-seats?trainId=${trainId}&journeyDate=${journeyDate}`}
            className="flex-1 text-center py-3 bg-indigo-600 rounded-xl text-white"
          >
            View All Seats
          </a>

          <a
            href={`/tc/verify-seats?trainId=${trainId}&journeyDate=${journeyDate}`}
            className="flex-1 text-center py-3 bg-purple-600 rounded-xl text-white"
          >
            Verify Seats
          </a>
        </div>

      </div>
    </PageLayout>
  );
}
