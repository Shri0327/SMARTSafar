import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

// Icons as inline SVGs
const TrainIcon = ({ className }) => (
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
    className={`transform-none rotate-0 ${className}`}
  >
    <rect width="16" height="16" x="4" y="3" rx="2" />
    <path d="M4 11h16" />
    <path d="M12 3v8" />
    <path d="m8 19-2 3" />
    <path d="m18 22-2-3" />
    <path d="M8 15h0" />
    <path d="M16 15h0" />
  </svg>
);

const SearchIcon = ({ className }) => (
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
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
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
const LiveIcon = ({ className }) => (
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
    <path d="M12 2v4" />
    <path d="m16.2 7.8 2.9-2.9" />
    <path d="M18 12h4" />
    <path d="m16.2 16.2 2.9 2.9" />
    <path d="M12 18v4" />
    <path d="m4.9 19.1 2.9-2.9" />
    <path d="M2 12h4" />
    <path d="m4.9 4.9 2.9 2.9" />
  </svg>
);
const SeatIcon = ({ className }) => (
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
    <path d="M19 9h-4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2z" />
    <path d="M15 9V5a3 3 0 0 0-3-3h-2" />
    <path d="M7 13h4" />
    <path d="M5 21v-8a2 2 0 0 1 2-2h4" />
    <path d="M19 21v-2" />
    <path d="M5 21v-2" />
  </svg>
);
const UsersIcon = ({ className }) => (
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
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const MoreIcon = ({ className }) => (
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
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
);
const MenuIcon = ({ className }) => (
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
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </svg>
);
const XIcon = ({ className }) => (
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
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const HomeIcon = ({ className }) => (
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
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

// ... imports ...

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem("token");

  const login = () => {
    navigate("/auth");
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      // Toggle scrolled state
      setIsScrolled(window.scrollY > 20);

      // Calculate scroll progress
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const scroll = `${totalScroll / windowHeight}`;
      setScrollProgress(Number(scroll));
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Train Search", icon: SearchIcon, path: "/trains/search" },
    { name: "PNR Status", icon: PNRIcon, path: "/trains/pnr" },
    { name: "Live Status", icon: LiveIcon, path: "/trains/live" },
    { name: "Seats", icon: SeatIcon, path: "/trains/seats" },
    ...(isLoggedIn
      ? [
          { name: "Dashboard", icon: HomeIcon, path: "/dashboard" },
          // { name: "Users", icon: UsersIcon, path: "/users" },
        ]
      : []),
  ];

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
          {/* Logo */}
          <Link
            to="/"
            className="flex-shrink-0 flex items-center gap-3 cursor-pointer group"
          >
            <div
              className={`p-2.5 rounded-xl transition-all duration-500 ease-out
    ${
      isScrolled
        ? "bg-indigo-600 text-white shadow-md shadow-indigo-300"
        : "bg-white/10 backdrop-blur-md text-white group-hover:bg-white/20"
    }`}
            >
              <TrainIcon
                className={`h-6 w-6 transition-colors duration-300
      ${isScrolled ? "text-purple-200" : "text-white"}
    `}
              />
            </div>

            <span
              className={`font-display font-bold text-2xl tracking-tight transition-colors duration-300 ${isScrolled ? "text-slate-900" : "text-white"}`}
            >
              Smart
              <span
                className={isScrolled ? "text-brand-600" : "text-brand-300"}
              >
                Safar
              </span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div
            className={`hidden md:flex space-x-1 items-center p-1.5 rounded-full border transition-all duration-500 ${isScrolled ? "bg-slate-100/50 border-slate-200/50" : "bg-white/5 border-white/10 backdrop-blur-sm"}`}
          >
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-2 px-5 py-2 rounded-full font-medium text-sm transition-all duration-300 hover:scale-105 active:scale-95 ${
                  isScrolled
                    ? "text-slate-600 hover:text-brand-600 hover:bg-white shadow-sm hover:shadow"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                <link.icon className="h-4 w-4" />
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn ? (
              <button
                onClick={logout}
                className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all transform hover:scale-105 active:scale-95 shadow-lg ${
                  isScrolled
                    ? "bg-red-600 text-white hover:bg-red-700 shadow-red-200"
                    : "bg-red-500 text-white hover:bg-red-600 shadow-black/20"
                }`}
              >
                Logout
              </button>
            ) : (
              <button
                onClick={login}
                className={`px-6 py-2.5 rounded-full font-bold text-sm
    transition-all transform hover:scale-105 active:scale-95 shadow-lg
    ${
      isScrolled
        ? "bg-slate-900 text-white hover:bg-slate-800 shadow-slate-300"
        : "bg-white text-slate-900 hover:bg-brand-50 shadow-black/20"
    }
  `}
              >
                Login
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2.5 rounded-xl hover:bg-black/5 transition-colors ${isScrolled ? "text-slate-900" : "text-white"}`}
            >
              {mobileMenuOpen ? (
                <XIcon className="w-6 h-6" />
              ) : (
                <MenuIcon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-xl border-t border-slate-100 shadow-2xl overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? "max-h-[32rem] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 pt-4 pb-8 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-4 px-4 py-4 rounded-2xl text-slate-600 hover:bg-brand-50 hover:text-brand-600 font-medium transition-all"
            >
              <div className="p-2.5 bg-slate-100 rounded-xl text-slate-500 group-hover:bg-brand-100 group-hover:text-brand-600 transition-colors">
                <link.icon className="h-5 w-5" />
              </div>
              <span className="text-lg">{link.name}</span>
            </Link>
          ))}
          <div className="pt-6 px-4">
            {isLoggedIn ? (
              <button
                onClick={logout}
                className={`w-full px-6 py-3 rounded-xl font-bold text-sm transition-all transform active:scale-95 shadow-lg ${
                  isScrolled
                    ? "bg-red-600 text-white shadow-red-200"
                    : "bg-red-500 text-white shadow-black/20"
                }`}
              >
                Logout
              </button>
            ) : (
              <button
                onClick={login}
                className={`w-full px-6 py-3 rounded-xl font-bold text-sm transition-all transform active:scale-95 shadow-lg ${
                  isScrolled
                    ? "bg-slate-900 text-white shadow-slate-200"
                    : "bg-white text-brand-600 shadow-black/20"
                }`}
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Scroll Progress Bar */}
      <div
        className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-brand-400 via-purple-500 to-brand-600 transition-all duration-100 ease-out"
        style={{ width: `${scrollProgress * 100}%` }}
      />
    </nav>
  );
}
