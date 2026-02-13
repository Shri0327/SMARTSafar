import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

/* ================= ICONS ================= */

const TrainIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={`transform-none rotate-0 ${className}`}>
    <rect width="16" height="16" x="4" y="3" rx="2" />
    <path d="M4 11h16" />
    <path d="M12 3v8" />
    <path d="m8 19-2 3" />
    <path d="m18 22-2-3" />
    <path d="M8 15h0" />
    <path d="M16 15h0" />
  </svg>
);

const PNRIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6" />
    <path d="M16 13H8" />
    <path d="M16 17H8" />
    <path d="M10 9H8" />
  </svg>
);

const HomeIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const SeatIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <path d="M19 9h-4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h4" />
    <path d="M15 9V5a3 3 0 0 0-3-3h-2" />
    <path d="M7 13h4" />
    <path d="M5 21v-8a2 2 0 0 1 2-2h4" />
    <path d="M19 21v-2" />
    <path d="M5 21v-2" />
  </svg>
);

const UsersIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const MenuIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </svg>
);

const XIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={className}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

/* ======================================== */

export default function TcNavbar() {

  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const isLoggedIn = !!localStorage.getItem("tcToken");

  const logout = () => {
    localStorage.removeItem("tcToken");
    navigate("/tc/login");
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const totalScroll = document.documentElement.scrollTop;
      const windowHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

      setScrollProgress(totalScroll / windowHeight);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ========= TC LINKS ========= */

const navLinks = [
  { name: "Dashboard", icon: HomeIcon, path: "/tc/dashboard" },

  // Entry point to search / select trains
  { name: "Train Search", icon: TrainIcon, path: "/tc" },

  { name: "PNR Status", icon: PNRIcon, path: "/tc/pnr" },

];


  /* =========================== */

  return (
    <nav
      className={`fixed w-full z-50 transition-all duration-500 border-b ${
        isScrolled
          ? "bg-white/80 backdrop-blur-md border-slate-200/50 py-3 shadow-sm"
          : "bg-transparent border-transparent py-5"
      }`}
    >

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex justify-between items-center">

          {/* LOGO */}
          <Link
            to="/tc/dashboard"
            className="flex-shrink-0 flex items-center gap-3 group"
          >
            <div className={`p-2.5 rounded-xl transition-all duration-500
              ${isScrolled
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-300"
                : "bg-white/10 backdrop-blur-md text-white group-hover:bg-white/20"
              }`}
            >
              <TrainIcon className={`h-6 w-6
                ${isScrolled ? "text-purple-200" : "text-white"}`} />
            </div>

            <span className={`font-bold text-2xl
              ${isScrolled ? "text-slate-900" : "text-white"}`}>
              Smart<span className="text-brand-500">Safar</span>
              <span className="ml-2 text-xs text-indigo-400">TC</span>
            </span>
          </Link>

          {/* DESKTOP LINKS */}
          <div className={`hidden md:flex space-x-1 items-center p-1.5 rounded-full
            ${isScrolled
              ? "bg-slate-100/50 border border-slate-200/50"
              : "bg-white/5 border border-white/10 backdrop-blur-sm"
            }`}
          >
            {navLinks.map(link => (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-2 px-5 py-2 rounded-full
                font-medium text-sm transition-all
                ${isScrolled
                  ? "text-slate-600 hover:text-brand-600 hover:bg-white"
                  : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                <link.icon className="h-4 w-4" />
                {link.name}
              </Link>
            ))}
          </div>

          {/* LOGOUT */}
          {isLoggedIn && (
            <button
              onClick={logout}
              className={`px-6 py-2.5 rounded-full font-bold text-sm
              ${isScrolled
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-red-500 text-white hover:bg-red-600"
              }`}
            >
              Logout
            </button>
          )}

          {/* MOBILE BUTTON */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2.5 rounded-xl
              ${isScrolled ? "text-slate-900" : "text-white"}`}
            >
              {mobileMenuOpen ? <XIcon /> : <MenuIcon />}
            </button>
          </div>

        </div>
      </div>

      {/* MOBILE MENU */}
      <div className={`md:hidden absolute top-full left-0 w-full
        bg-white/95 backdrop-blur-xl border-t border-slate-100 shadow-2xl
        ${mobileMenuOpen ? "max-h-[32rem]" : "max-h-0 overflow-hidden"}`}
      >
        <div className="px-4 pt-4 pb-8 space-y-2">

          {navLinks.map(link => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-4 px-4 py-4 rounded-xl
              text-slate-600 hover:bg-brand-50 hover:text-brand-600"
            >
              <link.icon className="h-5 w-5" />
              {link.name}
            </Link>
          ))}

          <button
            onClick={logout}
            className="w-full bg-red-600 text-white py-3 rounded-xl"
          >
            Logout
          </button>

        </div>
      </div>

      {/* SCROLL BAR */}
      <div
        className="absolute bottom-0 left-0 h-[2px]
        bg-gradient-to-r from-brand-400 via-purple-500 to-brand-600"
        style={{ width: `${scrollProgress * 100}%` }}
      />
    </nav>
  );
}
