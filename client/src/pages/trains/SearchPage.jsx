import { useState } from "react";
import PageLayout from "../../components/layout/PageLayout";

export default function SearchPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    // Mock search delay
    setTimeout(() => {
      setLoading(false);
      setResults(mockTrains);
    }, 1500);
  };

  return (
    <PageLayout title="Plan Your Journey">
      <div className="max-w-7xl mx-auto space-y-16 pb-20">

        {/* HERO SEARCH SECTION */}
        <div className="relative rounded-[3rem] overflow-hidden bg-slate-900 shadow-2xl shadow-indigo-500/20">
          {/* Dynamic Background */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/20 rounded-full blur-[128px]"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[128px]"></div>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
          </div>

          <div className="relative z-10 p-10 md:p-20 text-center">
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
              Where will you <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-indigo-300">go next?</span>
            </h1>
            <p className="text-slate-400 text-lg mb-12 max-w-2xl mx-auto">
              Search across thousands of trains and routes to find the perfect journey for your next adventure.
            </p>

            <form onSubmit={handleSearch} className="max-w-4xl mx-auto bg-white/10 backdrop-blur-xl border border-white/10 p-4 rounded-3xl flex flex-col md:flex-row gap-4 shadow-2xl">
              <div className="flex-1 relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <div className="w-2 h-2 rounded-full bg-brand-400"></div>
                </div>
                <input
                  type="text"
                  placeholder="From Station"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="w-full h-16 bg-slate-800/50 border border-white/5 rounded-2xl pl-10 pr-4 text-white placeholder-slate-400 focus:bg-slate-800 focus:border-brand-500/50 outline-none transition-all font-medium text-lg"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 bg-slate-700/50 px-2 py-1 rounded hidden group-focus-within:block">e.g. NDLS</div>
              </div>

              <div className="hidden md:flex items-center justify-center">
                <button type="button" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                </button>
              </div>

              <div className="flex-1 relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                </div>
                <input
                  type="text"
                  placeholder="To Station"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="w-full h-16 bg-slate-800/50 border border-white/5 rounded-2xl pl-10 pr-4 text-white placeholder-slate-400 focus:bg-slate-800 focus:border-brand-500/50 outline-none transition-all font-medium text-lg"
                />
              </div>

              <div className="w-full md:w-48">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-16 bg-slate-800/50 border border-white/5 rounded-2xl px-4 text-white placeholder-slate-400 focus:bg-slate-800 focus:border-brand-500/50 outline-none transition-all font-medium text-lg [color-scheme:dark]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-16 px-8 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-lg shadow-lg shadow-brand-900/30 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </form>

            {/* Popular Chips */}
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              <span className="text-sm font-bold text-slate-500 pt-1.5 mr-2">Trending:</span>
              {['Mumbai → Goa', 'Delhi → Jaipur', 'Bangalore → Mysore'].map(route => (
                <button key={route} className="px-3 py-1.5 rounded-lg bg-white/5 border border-dashed border-white/10 text-slate-400 text-sm hover:text-white hover:bg-white/10 hover:border-solid hover:border-white/20 transition-all">
                  {route}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RESULTS SECTION */}
        {results && (
          <div className="animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Available Trains</h2>
              <div className="text-slate-500 font-medium">{results.length} results found</div>
            </div>

            <div className="space-y-4">
              {results.map((train) => (
                <div key={train.number} className="group bg-white rounded-2xl p-6 border border-slate-100 shadow-md hover:shadow-xl transition-all cursor-pointer relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl group-hover:bg-indigo-100 transition-colors"></div>

                  <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center">
                    {/* Train Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-xl font-bold text-slate-900">{train.name}</h3>
                        <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-0.5 rounded border border-slate-200">{train.number}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-sm">
                        <span>Runs on:</span>
                        <span className="text-green-600 font-bold">M T W T F S S</span>
                      </div>
                    </div>

                    {/* Schedule */}
                    <div className="flex items-center gap-8">
                      <div className="text-center">
                        <div className="text-lg font-bold text-slate-800">{train.dep}</div>
                        <div className="text-xs font-bold text-slate-400">{train.from}</div>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-24 h-0.5 bg-slate-200 relative">
                          <div className="absolute left-0 w-1.5 h-1.5 rounded-full bg-slate-300 -translate-y-1/2 top-1/2"></div>
                          <div className="absolute right-0 w-1.5 h-1.5 rounded-full bg-slate-300 -translate-y-1/2 top-1/2"></div>
                        </div>
                        <span className="text-xs font-mono text-slate-400">{train.duration}</span>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-slate-800">{train.arr}</div>
                        <div className="text-xs font-bold text-slate-400">{train.to}</div>
                      </div>
                    </div>

                    {/* Classes */}
                    <div className="flex gap-2">
                      {['SL', '3A', '2A', '1A'].map(cls => (
                        <div key={cls} className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-100 group-hover:bg-white group-hover:border-indigo-100 group-hover:shadow-sm transition-all text-center min-w-[70px]">
                          <div className="text-xs font-bold text-slate-400 mb-0.5">{cls}</div>
                          <div className="text-sm font-bold text-slate-800">Available</div>
                        </div>
                      ))}
                    </div>

                    {/* Action */}
                    <button className="px-6 py-3 rounded-xl bg-brand-600 text-white font-bold shadow-lg shadow-brand-600/20 hover:bg-brand-500 transition-all active:scale-95">
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </PageLayout>
  );
}

const mockTrains = [
  { number: '12951', name: 'Rajdhani Express', from: 'NDLS', to: 'BCT', dep: '16:30', arr: '08:45', duration: '16h 15m' },
  { number: '12002', name: 'Shatabdi Express', from: 'NDLS', to: 'BCT', dep: '06:00', arr: '12:00', duration: '6h 00m' },
  { number: '22436', name: 'Vande Bharat', from: 'NDLS', to: 'BSB', dep: '06:00', arr: '14:00', duration: '8h 00m' },
];
