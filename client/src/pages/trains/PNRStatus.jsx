import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageLayout from "../../components/layout/PageLayout";
import { fetchPNRStatus, cancelBookingByPNR } from "../../api/booking.api";

export default function PNRStatus() {
  const [sp, setSp] = useSearchParams();
  const [pnr, setPnr] = useState(sp.get("pnr") || "");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState(null);
  const [info, setInfo] = useState("");

  useEffect(() => {
    const q = sp.get("pnr");
    if (q && q !== pnr) setPnr(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  const handleCheck = async () => {
    setErr("");
    setInfo("");
    setResult(null);

    const clean = (pnr || "").trim();
    if (!clean) {
      setErr("Enter your PNR");
      return;
    }

    setLoading(true);
    try {
      const res = await fetchPNRStatus(clean);
      setResult(res.data);
      setSp({ pnr: clean }); // shareable
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to fetch PNR status");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setErr("");
    setInfo("");

    const ticketPNR = result?.ticket?.pnr;
    if (!ticketPNR) return;

    const ok = window.confirm(
      "Cancel this ticket? Refund will be initiated as per policy.",
    );
    if (!ok) return;

    setLoading(true);
    try {
      const res = await cancelBookingByPNR(ticketPNR);

      const refund = res?.data?.totalRefund ?? 0;
      const pct = Math.round((res?.data?.refundPercent ?? 0) * 100);

      setInfo(
        res?.data?.alreadyCancelled
          ? "Ticket was already cancelled."
          : `✅ Cancelled. Refund initiated: ₹${refund} (${pct}% policy)`,
      );

      // refresh status
      const refreshed = await fetchPNRStatus(ticketPNR);
      setResult(refreshed.data);
    } catch (e) {
      setErr(e?.response?.data?.message || "Cancel failed");
    } finally {
      setLoading(false);
    }
  };

  const canCancel = result?.ticket?.status === "BOOKED"; // only allow cancel if booked

  return (
    <PageLayout title="Check PNR Status">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-10 text-center transition-all hover:bg-white/10 duration-500">
          <p className="text-slate-300 mb-8 text-lg font-light">
            Enter your PNR number below to get status updates.
          </p>

          <div className="relative group">
            <input
              type="text"
              value={pnr}
              onChange={(e) => setPnr(e.target.value)}
              placeholder="Enter PNR (e.g. PNR1234567890)"
              className="w-full bg-slate-800/50 text-white text-center text-xl tracking-widest placeholder-slate-500 p-6 rounded-2xl border border-white/10 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all group-hover:bg-slate-800/70 font-mono"
            />
            <button
              onClick={handleCheck}
              disabled={loading}
              className="mt-8 w-full py-4 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-bold text-lg rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-900/30 ring-1 ring-white/20 disabled:opacity-60"
            >
              {loading ? "Checking..." : "Check Status"}
            </button>
          </div>

          {err && <div className="mt-6 text-red-300">{err}</div>}
          {info && <div className="mt-6 text-emerald-300">{info}</div>}
        </div>

        {result && (
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <div className="text-2xl font-bold text-white">
                  {result.ticket.train_number} — {result.ticket.train_name}
                </div>
                <div className="text-white/70 mt-1">
                  PNR: <span className="font-mono">{result.ticket.pnr}</span> •
                  Date: {result.ticket.journey_date} • Ticket Status:{" "}
                  <span className="font-semibold">{result.ticket.status}</span>
                </div>
              </div>

              <div className="text-white/70">
                Payment:{" "}
                <span className="font-semibold">
                  {result.ticket.payment_status || "N/A"}
                </span>{" "}
                • ₹{result.ticket.amount || 0}
              </div>
            </div>

            {/* ✅ Cancel button */}
            <div className="mt-6 flex flex-col md:flex-row gap-3">
              <button
                onClick={handleCancel}
                disabled={!canCancel || loading}
                className={`w-full md:w-auto px-6 py-3 rounded-2xl font-bold transition-all
                  ${canCancel
                    ? "bg-red-600 hover:bg-red-500 active:scale-95"
                    : "hidden" // Hide if not bookable (e.g. MISSED/CANCELLED/COMPLETED)
                  } disabled:opacity-60`}
              >
                {loading ? "Processing..." : "Cancel Ticket"}
              </button>

              {/* Status Messages */}
              {result.ticket.status === 'CANCELLED' && (
                <div className="bg-red-500/20 text-red-200 px-6 py-3 rounded-2xl font-bold border border-red-500/30">
                  Ticket Cancelled
                </div>
              )}

              {result.ticket.status === 'MISSED' && (
                <div className="bg-orange-500/20 text-orange-200 px-6 py-3 rounded-2xl font-bold border border-orange-500/30">
                  Missed Train Reported. Refund Initiated.
                </div>
              )}

              {result.ticket.status === 'COMPLETED' && (
                <div className="bg-green-500/20 text-green-200 px-6 py-3 rounded-2xl font-bold border border-green-500/30">
                  Journey Completed
                </div>
              )}

              {!canCancel && (
                <div className="text-white/60 text-sm flex items-center">
                  Ticket can only be cancelled when status is BOOKED.
                </div>
              )}

              {/* REPORT MISSED TRAIN (Demo Specific) */}
              {result.ticket.status === 'BOOKED' && (() => {
                // Time Validation Logic
                // Time Validation Logic
                const now = new Date();
                // Safe Local Parsing
                const [y, m, d] = result.ticket.journey_date.split("-").map(Number);
                const [hours, mins] = (result.ticket.departure_time || "00:00:00").split(':').map(Number);

                const depTime = new Date(y, m - 1, d, hours, mins, 0, 0); // Local time construction

                // 15 Minutes Window
                const windowEnd = new Date(depTime.getTime() + 15 * 60 * 1000);

                // Check if active
                const hasStarted = now >= depTime;
                const isWithinWindow = now <= windowEnd;
                const isReportable = hasStarted && isWithinWindow;

                // Override for Demo (Optional: if date is wrong, we might strictly fail)
                // For now, strict check as requested.

                if (!isReportable) {
                  console.log("DEBUG MISSED TRAIN:", {
                    now: now.toString(),
                    depTime: depTime.toString(),
                    windowEnd: windowEnd.toString(),
                    hasStarted,
                    isWithinWindow,
                    hours, mins
                  });
                  return null;
                }

                return (
                  <div className="flex flex-col gap-2 w-full md:w-auto">
                    <button
                      onClick={async () => {
                        if (!confirm("Are you sure you missed the train? You will get 50% refund.")) return;
                        setLoading(true);
                        try {
                          const { reportMissedTrain } = await import("../../api/booking.api");
                          await reportMissedTrain(result.ticket.pnr);
                          alert("Reported! Refund initiated.");
                          handleCheck();
                        } catch (e) {
                          alert(e?.response?.data?.message || "Failed to report.");
                        } finally {
                          setLoading(false);
                        }
                      }}
                      className="px-6 py-3 rounded-2xl font-bold transition-all shadow-lg bg-orange-600 hover:bg-orange-500 text-white shadow-orange-900/20"
                    >
                      I Missed My Train
                    </button>
                  </div>
                );
              })()}
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold text-white mb-3">
                Passengers
              </h3>

              <div className="grid gap-3">
                {result.passengers.map((p) => (
                  <div
                    key={p.passenger_id}
                    className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 bg-black/20 border border-white/10 rounded-2xl p-4"
                  >
                    <div className="text-white">
                      <div className="font-semibold">
                        {p.name}{" "}
                        <span className="text-white/60 font-normal">
                          ({p.gender || "-"}, {p.age ?? "-"})
                        </span>
                      </div>
                      <div className="text-white/70 text-sm">
                        {p.from_station} → {p.to_station} • Seat status:{" "}
                        <span className="font-semibold">{p.seat_status}</span>
                      </div>
                    </div>

                    <div className="text-white/80 font-mono">
                      {p.coach_number ? `${p.coach_number}-` : ""}
                      {p.seat_number || "Not assigned"}{" "}
                      <span className="text-white/60">
                        {p.class_code ? `(${p.class_code})` : ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Refund note */}
            <div className="mt-6 text-xs text-white/50">
              Note: Refunds are marked as <b>INITIATED</b> in DB. Later you can
              add a “refund processor” job to mark them <b>PROCESSED</b>.
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
