import { useState } from "react";
import PageLayout from "../../components/layout/PageLayout";
import StationAutocomplete from "../../components/trains/StationAutocomplete";
import { getTrainRoutes } from "../../api/train.api";
import { useNavigate } from "react-router-dom";

export default function SearchTrains() {
  const [fromStation, setFromStation] = useState(null);
  const [toStation, setToStation] = useState(null);
  const [date, setDate] = useState("");
  const [trains, setTrains] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!fromStation || !toStation || !date) {
      setError("Please select stations and date");
      return;
    }

    const res = await getTrainRoutes(
      fromStation.station_id,
      toStation.station_id,
      date,
    );

    setTrains(res.data.data);
  };

  const handleTrainClick = (train) => {
    navigate(
      `/booking/seats?trainId=${train.train_id}` +
        `&journeyDate=${date}` +
        `&fromStationId=${fromStation.station_id}` +
        `&toStationId=${toStation.station_id}` +
        `&fromStationName=${encodeURIComponent(fromStation.station_name)}` +
        `&toStationName=${encodeURIComponent(toStation.station_name)}` +
        `&trainNumber=${train.train_number}`,
    );
  };

  return (
    <PageLayout title="Search Trains">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="bg-white/5 rounded-3xl p-10">
          <div className="grid md:grid-cols-3 gap-8">
            <StationAutocomplete
              label="From Station"
              placeholder="New Delhi"
              onSelect={setFromStation}
            />

            <StationAutocomplete
              label="To Station"
              placeholder="Mumbai"
              onSelect={setToStation}
            />

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-slate-800/50 text-white p-4 rounded-xl border border-white/10"
            />
          </div>

          {error && <p className="text-red-400 mt-6 text-center">{error}</p>}

          <button
            onClick={handleSearch}
            className="mt-10 w-full py-4 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-bold rounded-2xl"
          >
            Search Trains
          </button>
        </div>

        {trains.map((t) => (
          <div
            key={t.train_id}
            onClick={() => handleTrainClick(t)}
            className="bg-white rounded-2xl p-6 shadow-lg text-slate-800
                       cursor-pointer hover:shadow-xl hover:scale-[1.01]
                       transition-all"
          >
            <h3 className="text-xl font-bold text-slate-900">
              {t.train_number} – {t.train_name}
            </h3>

            <p className="text-sm text-slate-600 mt-1">
              {t.from_station} ({t.from_departure}) → {t.to_station} (
              {t.to_arrival})
            </p>

            <div className="mt-4 text-indigo-600 font-semibold">
              Book Seats →
            </div>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}
