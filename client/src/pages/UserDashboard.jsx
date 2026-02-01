import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";
import api from "../api";
import CountdownTimer from "../components/common/CountdownTimer";
import { fetchPNRStatus } from "../api/booking.api";
import TicketCard from "../components/trains/TicketCard";

function getDisplayNameFromToken() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    const email = payload?.sub || payload?.email || null;
    if (!email) return null;
    const name = String(email).split("@")[0];
    if (!name) return null;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return null;
  }
}

export default function UserDashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [modalPNR, setModalPNR] = useState(null);
  const [ticketResult, setTicketResult] = useState(null);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketError, setTicketError] = useState("");

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await api.get("/bookings/my-bookings");
      setBookings(res.data.data);
    } catch (err) {
      console.error("Failed to load bookings", err);
    } finally {
      setLoading(false);
    }
  };

  const openTicketModal = async (pnr) => {
    setTicketModalOpen(true);
    setModalPNR(pnr);
    setTicketResult(null);
    setTicketError("");
    setTicketLoading(true);

    try {
      const res = await fetchPNRStatus(pnr);
      setTicketResult(res.data);
    } catch {
      setTicketError("Failed to load ticket");
    } finally {
      setTicketLoading(false);
    }
  };

  const closeTicketModal = () => {
    setTicketModalOpen(false);
    setModalPNR(null);
    setTicketResult(null);
  };

  // Sort info: Future trips first, then past trips
  const sortedBookings = [...bookings].sort(
    (a, b) => new Date(b.journey_date) - new Date(a.journey_date),
  );

  const upcomingTrip = bookings.find(
    (b) => new Date(b.journey_date) > new Date() && b.status !== "CANCELLED",
  );

  // Fallback to latest trip if no upcoming trip
  const displayTrip = upcomingTrip || sortedBookings[0];
  const isUpcoming =
    displayTrip && new Date(displayTrip.journey_date) > new Date();

  return (
    <PageLayout title="Command Center">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT: MAIN CONTENT (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          {/* WELCOME HEADER */}
          <div className="bg-gradient-to-r from-brand-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-brand-900/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10">
              <h2 className="text-3xl font-display font-bold mb-2">
                Ready to travel, {getDisplayNameFromToken() || "traveler"}?
              </h2>
              <p className="text-brand-100 mb-6 max-w-md">
                You have{" "}
                {upcomingTrip
                  ? "an upcoming journey to catch."
                  : "no active upcoming bookings. Here is your latest trip."}
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => navigate("/")}
                  className="px-6 py-2.5 bg-brand-800/50 text-white font-bold rounded-xl border border-white/20 shadow-sm hover:shadow-md transition-all active:scale-95"
                >
                  Book Ticket
                </button>
                <button
                  onClick={() => navigate("/trains/pnr")}
                  className="px-6 py-2.5 bg-brand-800/50 text-white font-bold rounded-xl border border-white/20 hover:bg-brand-800/70 transition-all"
                >
                  Check PNR
                </button>
              </div>
            </div>
          </div>

          {/* UPCOMING / LATEST TRIP CARD */}
          {displayTrip && (
            <div className="group relative bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
              <div
                className={`absolute top-0 right-0 px-4 py-1.5 text-xs font-bold uppercase rounded-bl-2xl ${isUpcoming ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}
              >
                {isUpcoming ? "Confirming" : displayTrip.status}
              </div>

              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {isUpcoming ? "Upcoming Journey" : "Latest Journey"}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">
                      {displayTrip.train_name}
                    </h3>
                    <div className="font-mono text-slate-500 text-sm">
                      {displayTrip.train_number}
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div>
                      <div className="text-xs text-slate-400 font-bold uppercase">
                        From
                      </div>
                      <div className="text-lg font-bold text-slate-900">
                        {displayTrip.from_station || "NDLS"}
                      </div>
                      <div className="text-xs text-slate-500">10:00 AM</div>
                    </div>

                    <div className="flex-1 flex flex-col items-center px-4">
                      <div className="w-full h-[2px] bg-slate-200 relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-slate-300 rounded-full"></div>
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-slate-300 rounded-full"></div>
                        <div className="absolute left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 bg-white px-2 text-xl">
                          🚆
                        </div>
                      </div>
                      <div className="mt-1 text-xs font-mono text-slate-400 text-center">
                        8h 20m
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-slate-400 font-bold uppercase">
                        To
                      </div>
                      <div className="text-lg font-bold text-slate-900">
                        {displayTrip.to_station || "BCT"}
                      </div>
                      <div className="text-xs text-slate-500">06:20 PM</div>
                    </div>
                  </div>
                </div>

                <div className="md:border-l md:border-slate-100 md:pl-8 flex flex-col justify-center min-w-[200px]">
                  <div className="text-center mb-4">
                    <div className="text-xs font-bold text-slate-400 uppercase mb-1">
                      {isUpcoming ? "Time Left" : "Journey Date"}
                    </div>
                    {isUpcoming ? (
                      <CountdownTimer targetDate={displayTrip.journey_date} />
                    ) : (
                      <div className="text-xl font-bold text-slate-700">
                        {new Date(displayTrip.journey_date).toDateString()}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => openTicketModal(displayTrip.pnr)}
                    className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors"
                  >
                    View Ticket
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* RECENT HISTORY */}
          <div>
            <h3 className="text-xl font-bold text-slate-800 mb-6">
              Recent History
            </h3>
            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-32 bg-slate-100 rounded-2xl animate-pulse"
                  ></div>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
                <p className="text-slate-400 mb-2">No past journeys</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((b) => (
                  <div
                    key={b.ticket_id}
                    className="group flex flex-col sm:flex-row bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg transition-all overflow-hidden cursor-pointer"
                    onClick={() => openTicketModal(b.pnr)}
                  >
                    {/* Left Stub */}
                    <div className="bg-slate-50 p-6 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-slate-200 min-w-[100px]">
                      <span className="text-2xl font-bold text-slate-300 group-hover:text-brand-500 transition-colors">
                        {new Date(b.journey_date).getDate()}
                      </span>
                      <span className="text-xs font-bold text-slate-400 uppercase">
                        {new Date(b.journey_date).toLocaleString("default", {
                          month: "short",
                        })}
                      </span>
                    </div>

                    {/* Main Ticket Info */}
                    <div className="flex-1 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <h4 className="font-bold text-slate-900 text-lg">
                          {b.train_name}
                        </h4>
                        <div className="text-slate-500 text-sm font-mono">
                          {b.pnr} • {b.train_number}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${b.status === "CANCELLED" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}
                        >
                          {b.status === "CANCELLED" ? "Cancelled" : "Booked"}
                        </span>
                        <svg
                          className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                ))}
                {bookings.length > 5 && (
                  <div className="text-center pt-4 text-sm text-slate-400 font-bold uppercase tracking-widest">
                    Showing all {bookings.length} trips
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: STATS SIDEBAR (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* STATS CARD */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">
              Your Details
            </h3>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-2xl font-bold text-slate-900">
                    {bookings.length}
                  </div>
                  <div className="text-xs text-slate-500 font-bold uppercase">
                    Total Trips
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-2xl font-bold text-slate-900">0</div>
                  <div className="text-xs text-slate-500 font-bold uppercase">
                    Kilometers
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PROMO / INFO */}
          <div className="bg-slate-900 rounded-3xl p-6 relative overflow-hidden text-center">
            <div className="relative z-10">
              <h3 className="text-white font-bold text-lg mb-2">
                Download App
              </h3>
              <p className="text-slate-400 text-sm mb-4">
                Get live updates and smoother booking on the go.
              </p>
              <button className="text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors">
                Coming Soon
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ======================
   TICKET MODAL
====================== */}
      {ticketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-950 w-full max-w-4xl rounded-2xl relative max-h-[90vh] overflow-y-auto">
            {/* CLOSE */}
            <button
              onClick={closeTicketModal}
              className="absolute top-4 right-4 text-white text-xl"
            >
              ✕
            </button>

            <div className="p-8">
              {ticketLoading && (
                <div className="text-white text-center py-20">
                  Loading ticket...
                </div>
              )}

              {ticketError && (
                <div className="text-red-400 text-center py-20">
                  {ticketError}
                </div>
              )}

              {ticketResult && (
                <TicketCard
                  bookingDetails={ticketResult}
                  onRefresh={() =>
                    fetchPNRStatus(modalPNR).then((res) =>
                      setTicketResult(res.data),
                    )
                  }
                />
              )}
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
