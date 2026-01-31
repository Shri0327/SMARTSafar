import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageLayout from "../../components/layout/PageLayout";
import { fetchPNRStatus, cancelBookingByPNR, reportMissedTrain } from "../../api/booking.api";

export default function PNRStatus() {
  const [sp, setSp] = useSearchParams();
  const [pnr, setPnr] = useState(sp.get("pnr") || "");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState(null);
  const [info, setInfo] = useState("");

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
      const res = await fetchPNRStatus(clean);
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

    if (!window.confirm("Cancel this ticket? Refund will be initiated as per policy.")) return;

    setLoading(true);
    try {
      const res = await cancelBookingByPNR(ticketPNR);
      const refund = res?.data?.totalRefund ?? 0;
      setInfo(res?.data?.alreadyCancelled ? "Ticket was already cancelled." : `✅ Cancelled. Refund initiated: ₹${refund}`);

      const refreshed = await fetchPNRStatus(ticketPNR);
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

    if (!window.confirm("Mark this train as MISSED? You will receive a 50% refund as per TDR policy.")) return;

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
    <PageLayout title="PNR Status">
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
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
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
                {loading ? <div className="animate-spin w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full"></div> : "GO"}
              </button>
            </div>
          </div>

          {err && <div className="text-center text-red-400 font-bold bg-red-900/20 py-3 rounded-lg border border-red-500/20 inline-block px-8 animate-shake">{err}</div>}
          {info && <div className="text-center text-emerald-400 font-bold bg-emerald-900/20 py-3 rounded-lg border border-emerald-500/20 inline-block px-8">{info}</div>}
        </div>

        {/* HOLOGRAPHIC TICKET */}
        {result && (
          <div className="animate-fade-in-up md:px-8">
            <div className="relative group perspective-1000">
              {/* Holographic Glow */}
              <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-400 via-indigo-500 to-purple-500 rounded-[2.5rem] blur opacity-30 group-hover:opacity-60 transition duration-500"></div>

              <div className="relative bg-white rounded-[2.5rem] overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-[1.01]">

                {/* Ticket Header (Blue Strip) */}
                <div className="bg-slate-900 p-8 flex justify-between items-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                  <div className="relative z-10 flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <span className="text-2xl">🚆</span>
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg tracking-wider">SMART SAFAR</h3>
                      <p className="text-slate-400 text-xs uppercase tracking-[0.2em]">Official E-Ticket</p>
                    </div>
                  </div>

                  {/* Visual QR Code */}
                  <div className="hidden md:block bg-white p-2 rounded-lg">
                    <div className="w-16 h-16 bg-slate-900 pattern-dots opacity-80"></div>
                  </div>
                </div>

                {/* Ticket Body */}
                <div className="p-8 md:p-12 relative bg-[url('https://www.transparenttextures.com/patterns/graphy.png')]">

                  {/* Status Stamp */}
                  <div className={`absolute top-8 right-8 text-sm font-bold px-4 py-1 rounded-full border-2 
                            ${result.ticket.status === 'BOOKED' ? 'bg-green-50 border-green-500 text-green-600' : 'bg-orange-50 border-orange-500 text-orange-600'} 
                            uppercase tracking-wider rotate-[-5deg] shadow-lg`}>
                    {result.ticket.status}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                    <div>
                      <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">PNR Number</div>
                      <div className="text-5xl font-mono font-black text-slate-800 tracking-wider text-shadow-sm">{result.ticket.pnr}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Train Number</div>
                      <div className="text-4xl font-display font-bold text-slate-800">{result.ticket.train_name}</div>
                      <div className="text-brand-600 font-mono font-bold text-lg mt-1">{result.ticket.train_number} • {result.ticket.class_code || 'SL'}</div>
                    </div>
                  </div>

                  {/* Route Timeline */}
                  <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-10 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-brand-500"></div>
                    <div>
                      <div className="text-xs text-slate-400 font-bold uppercase">From</div>
                      <div className="text-2xl font-bold text-slate-800">{result.passengers[0]?.from_station || 'Origin'}</div>
                      <div className="text-sm font-medium text-slate-500">{new Date(result.ticket.journey_date).toDateString()}</div>
                    </div>
                    <div className="flex-1 mx-8 flex flex-col items-center">
                      <div className="w-full h-0.5 bg-slate-300 relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-400"></div>
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-400"></div>
                        <div className="absolute left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 bg-slate-50 px-2 text-slate-400 text-xl">✈</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400 font-bold uppercase">To</div>
                      <div className="text-2xl font-bold text-slate-800">{result.passengers[0]?.to_station || 'Dest'}</div>
                    </div>
                  </div>

                  {/* Passengers */}
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Passenger Details</div>
                    <div className="grid gap-4">
                      {result.passengers.map((p, i) => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-xl border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">{i + 1}</div>
                            <div>
                              <div className="font-bold text-slate-900 text-lg">{p.name}</div>
                              <div className="text-sm text-slate-500 font-medium">{p.gender}, {p.age} years</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-lg font-mono font-bold ${(p.seat_status || '').includes('CNF') ? 'text-green-600' : 'text-orange-500'}`}>
                              {p.seat_status || 'WAITING'}
                            </div>
                            {p.coach_number && <div className="text-sm font-bold text-slate-800">{p.coach_number}-{p.seat_number}</div>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Ticket Footer */}
                <div className="bg-slate-50 p-6 flex justify-between items-center border-t border-slate-100">
                  <div className="text-xs text-slate-400 font-medium max-w-xs">
                    This is a system generated digital ticket. Please carry a valid ID proof during your journey.
                  </div>
                  <div className="flex gap-4">
                    {canCancel && (
                      <button
                        onClick={handleCancel}
                        disabled={loading}
                        className="px-6 py-3 rounded-xl text-red-600 font-bold hover:bg-red-50 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                    {canCancel && (
                      <button
                        onClick={handleMissed}
                        disabled={loading}
                        className="px-6 py-3 rounded-xl text-orange-600 font-bold hover:bg-orange-50 transition-colors"
                      >
                        Missed Train?
                      </button>
                    )}
                    <button className="px-8 py-3 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 shadow-xl shadow-slate-900/10 transition-all active:scale-95">
                      Download PDF
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </PageLayout>
  );
}
