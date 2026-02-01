import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  fetchPNRStatus,
  cancelBookingByPNR,
  reportMissedTrain,
} from "../../api/booking.api";
import TicketCard from "../../components/trains/TicketCard";
import { fetchTcPNRStatus } from "../../api/ticketCollector.api";
import { useLocation } from "react-router-dom";

export default function PNRStatus() {
  const [sp, setSp] = useSearchParams();
  const [pnr, setPnr] = useState(sp.get("pnr") || "");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState(null);
  const [info, setInfo] = useState("");

  const location = useLocation();
  const isTc = location.pathname.startsWith("/tc");

  useEffect(() => {
    const q = sp.get("pnr");
    if (q && q !== pnr) {
      setPnr(q);
      handleCheck(q);
    }
  }, [sp]);

  const handleCheck = async (overridePnr) => {
    setErr("");
    setInfo("");
    setResult(null);

    const clean = (overridePnr || pnr || "").trim();
    if (!clean) {
      setErr("Enter your PNR");
      return;
    }

    setLoading(true);
    try {
      const res = isTc
        ? await fetchTcPNRStatus(clean)
        : await fetchPNRStatus(clean);
      setResult(res.data);
      if (!overridePnr) setSp({ pnr: clean });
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

    if (
      !window.confirm(
        "Cancel this ticket? Refund will be initiated as per policy.",
      )
    )
      return;

    setLoading(true);
    try {
      const res = await cancelBookingByPNR(ticketPNR);
      const refund = res?.data?.totalRefund ?? 0;
      setInfo(
        res?.data?.alreadyCancelled
          ? "Ticket was already cancelled."
          : `✅ Cancelled. Refund initiated: ₹${refund}`,
      );

      const refreshed = isTc
        ? await fetchTcPNRStatus(ticketPNR)
        : await fetchPNRStatus(ticketPNR);
      setResult(refreshed.data);
    } catch (e) {
      setErr(e?.response?.data?.message || "Cancel failed");
    } finally {
      setLoading(false);
    }
  };

  const handleMissed = async () => {
    setErr("");
    setInfo("");

    const ticketPNR = result?.ticket?.pnr;
    if (!ticketPNR) return;

    if (
      !window.confirm(
        "Mark this train as MISSED? You will receive a 50% refund as per TDR policy.",
      )
    )
      return;

    setLoading(true);
    try {
      const res = await reportMissedTrain(ticketPNR);
      const refund = res?.refundAmount ?? 0;
      setInfo(`✅ Reported as Missed. Refund initiated: ₹${refund}`);

      const refreshed = await fetchPNRStatus(ticketPNR);
      setResult(refreshed.data);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to report missed train");
    } finally {
      setLoading(false);
    }
  };

  const canCancel = result?.ticket?.status === "BOOKED";

  return (
    <>
      <div className="max-w-4xl mx-auto space-y-12 pb-20">
        {/* HERO SEARCH SECTION */}
        <div className="text-center space-y-8">
          <h1 className="text-5xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-brand-200 tracking-tight drop-shadow-2xl">
            Check Status
          </h1>

          <div className="relative max-w-2xl mx-auto group">
            <div className="absolute -inset-1 bg-gradient-to-r from-brand-600 via-purple-600 to-indigo-600 rounded-2xl blur-lg opacity-40 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-slate-900 border border-white/10 rounded-2xl p-2 shadow-2xl">
              <div className="pl-6 text-slate-400">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                type="text"
                value={pnr}
                onChange={(e) => setPnr(e.target.value)}
                placeholder="Enter 10-digit PNR"
                className="w-full bg-transparent border-none outline-none text-2xl font-mono font-bold text-white placeholder-slate-600 px-6 py-4 uppercase tracking-widest"
                maxLength={10}
              />
              <button
                onClick={() => handleCheck()}
                disabled={loading}
                className="bg-white text-slate-900 hover:bg-brand-50 font-bold py-4 px-8 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-white/10"
              >
                {loading ? (
                  <div className="animate-spin w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full"></div>
                ) : (
                  "GO"
                )}
              </button>
            </div>
          </div>

          {err && (
            <div className="text-center text-red-400 font-bold bg-red-900/20 py-3 rounded-lg border border-red-500/20 inline-block px-8 animate-shake">
              {err}
            </div>
          )}
          {info && (
            <div className="text-center text-emerald-400 font-bold bg-emerald-900/20 py-3 rounded-lg border border-emerald-500/20 inline-block px-8">
              {info}
            </div>
          )}
        </div>

        {/* HOLOGRAPHIC TICKET */}
        {result && (
          <TicketCard
            bookingDetails={result}
            onRefresh={() =>
              (isTc ? fetchTcPNRStatus(pnr) : fetchPNRStatus(pnr)).then((res) =>
                setResult(res.data),
              )
            }
          />
        )}
      </div>
    </>
  );
}
