import TcNavbar from "../tc/TcNavbar";

export default function TcLayout({ children, title }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-white">

      {/* Background Effects (same vibe as user) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px]" />
      </div>

      {/* TC Navbar */}
      <TcNavbar />

      {/* Page Content */}
      <div className="relative z-10 pt-28 px-4 pb-12 max-w-7xl mx-auto">

        {title && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white">
              {title}
            </h1>
            <div className="mt-1 w-20 h-1 bg-indigo-500 rounded-full" />
          </div>
        )}

        {children}

      </div>
    </div>
  );
}
