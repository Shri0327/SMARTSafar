import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import TcLayout from "../../components/layout/TcLayout";
import { getTcChart } from "../../api/ticketCollector.api";

export default function TcChart() {

  const [params] = useSearchParams();
  const trainQuery = params.get("trainQuery");
  const journeyDate = params.get("journeyDate");

  const [chartData, setChartData] = useState([]);
  const [trainName, setTrainName] = useState("");
  const [trainNumber, setTrainNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [coachFilter, setCoachFilter] = useState("ALL");

  const [currentPage, setCurrentPage] = useState(1);

  const rowsPerPage = 25;

  useEffect(() => {

    if (!trainQuery || !journeyDate) {
      setError("Missing parameters");
      setLoading(false);
      return;
    }

    const loadChart = async () => {
      try {
        const res = await getTcChart(trainQuery, journeyDate);
        setChartData(res.data.chart);
        setTrainName(res.data.trainName);
        setTrainNumber(res.data.trainNumber);
      } catch (err) {
        console.error(err);
        setError("Failed to load chart");
      } finally {
        setLoading(false);
      }
    };

    loadChart();

  }, [trainQuery, journeyDate]);

  const normalize = (v) => String(v ?? "").toLowerCase();

  const isPnrSearch = (term) => /^pnr\d+$/i.test(term);

  const uniqueCoaches = ["ALL", ...new Set(chartData.map(r => r.coach_number))];

  const filteredChartData = chartData.filter((row) => {

    const term = normalize(searchTerm);

    const coach = normalize(row.coach_number);
    const seat = normalize(row.seat_number);
    const pnr = normalize(row.pnr);
    const name = normalize(row.passenger_name);
    const status = normalize(row.status);

    const combo = term.match(/^([a-z]+)(\d+)-(\d+)$/);

    let matchesSearch = true;

    if (term) {

      if (combo) {
        const coachPart = combo[1] + combo[2];
        const seatPart = combo[3];
        matchesSearch = coach === coachPart && seat === seatPart;
      }

      else if (isPnrSearch(term)) {
        matchesSearch = pnr.includes(term);
      }

      else {
        matchesSearch =
          name.includes(term) ||
          coach === term ||
          seat === term ||
          status.includes(term);
      }

    }

    const matchesStatus =
      statusFilter === "ALL" || row.status === statusFilter;

    const matchesCoach =
      coachFilter === "ALL" || row.coach_number === coachFilter;

    return matchesSearch && matchesStatus && matchesCoach;

  });

  const totalPages = Math.ceil(filteredChartData.length / rowsPerPage);

  const paginatedData = filteredChartData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <TcLayout title={`Reservation Chart - (${trainNumber}) ${trainName} `}>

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

          <div className="mb-4 flex gap-3">

            <input
              type="text"
              placeholder="Search PNR / Name / Coach / Seat / Status"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full p-3 border rounded-lg shadow-sm focus:outline-none text-white"
            />

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="p-3 border rounded-lg shadow-sm focus:outline-none text-white bg-slate-800 placeholder-slate-200"
            >
              <option value="ALL">All Status</option>
              <option value="AVAILABLE">Available</option>
              <option value="BOOKED">Booked</option>
              <option value="BOARDED">Boarded</option>
            </select>

            <select
              value={coachFilter}
              onChange={(e) => {
                setCoachFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="p-3 border rounded-lg shadow-sm focus:outline-none text-white bg-slate-800"
            >
              {uniqueCoaches.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

          </div>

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

                {paginatedData.map((row, idx) => (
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

            {paginatedData.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                No matching records found
              </div>
            )}

          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-6">

              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="px-4 py-2 border rounded disabled:opacity-50"
              >
                Prev
              </button>

              <span className="text-slate-600 font-medium">
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="px-4 py-2 border rounded disabled:opacity-50"
              >
                Next
              </button>

            </div>
          )}

        </div>
      )}

    </TcLayout>
  );
}
