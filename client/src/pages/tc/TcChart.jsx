import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import TcLayout from "../../components/layout/TcLayout";
import { getTcChart } from "../../api/ticketCollector.api";

export default function TcChart() {

  const [params] = useSearchParams();
  const trainQuery = params.get("trainQuery");
  const journeyDate = params.get("journeyDate");

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ================= LOAD CHART ================= */

  useEffect(() => {

    if (!trainQuery || !journeyDate) {
      setError("Missing parameters");
      setLoading(false);
      return;
    }

    const loadChart = async () => {
      try {
        const res = await getTcChart(trainQuery, journeyDate);
        setChartData(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load chart");
      } finally {
        setLoading(false);
      }
    };

    loadChart();

  }, [trainQuery, journeyDate]);

  /* ================= UI ================= */

  return (
    <TcLayout title={`Reservation Chart - ${trainQuery}`}>

      {loading && (
        <div className="text-center text-slate-400 mt-20">
          Loading Chart...
        </div>
      )}

      {error && (
        <div className="text-center text-red-400 mt-20">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="max-w-7xl mx-auto px-4">

          <div className="bg-white rounded-xl shadow-xl overflow-hidden">

            <table className="w-full text-left">

              <thead className="bg-slate-100 text-slate-600 uppercase text-sm font-bold">
                <tr>
                  <th className="p-4">Coach</th>
                  <th className="p-4">Seat</th>
                  <th className="p-4">PNR</th>
                  <th className="p-4">Passenger Name</th>
                  <th className="p-4">Age / Gender</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {chartData.map((row, idx) => (
                  <tr
                    key={`${row.seat_id}-${idx}`}
                    className={
                      row.status === "BOARDED"
                        ? "bg-green-50"
                        : "hover:bg-slate-50"
                    }
                  >
                    <td className="p-4 font-bold text-slate-800">
                      {row.coach_number}
                    </td>

                    <td className="p-4 text-slate-600">
                      {row.seat_number}
                    </td>

                    <td className="p-4 font-mono text-blue-600">
                      {row.pnr || "-"}
                    </td>

                    <td className="p-4 font-medium text-slate-800">
                      {row.passenger_name || "VACANT"}
                    </td>

                    <td className="p-4 text-slate-500">
                      {row.age ? `${row.age} / ${row.gender}` : "-"}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold
                          ${
                            row.status === "BOARDED"
                              ? "bg-green-100 text-green-700"
                              : row.status === "BOOKED"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

            {chartData.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                No chart data available
              </div>
            )}

          </div>

        </div>
      )}

    </TcLayout>
  );
}
