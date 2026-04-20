/**
 * HushhTechHeader — Fixed header with hamburger menu + stock ticker
 * Always fixed to top of viewport. Includes spacer div to prevent
 * content from hiding behind it.
 *
 * Left: Hushh logo + brand name. Right: hamburger menu button.
 * Below: Scrolling stock ticker with live quotes (Google, Apple, etc.)
 */
import React, { useEffect, useRef, useState } from "react";
import hushhLogo from "../images/Hushhogo.png";
import HushhTechNavDrawer from "../hushh-tech-nav-drawer/HushhTechNavDrawer";
import { useStockQuotes, StockQuote } from "../../hooks/useStockQuotes";
import { useNavigate } from "react-router-dom";
import { useAuthSession } from "../../auth/AuthSessionProvider";

/* ── Chip-based ticker component — matches Navbar design ── */
const TickerChip = ({ quote, isLoading }: { quote: StockQuote; isLoading?: boolean }) => (
  <div className="group flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white border border-gray-200 shadow-sm pl-1.5 pr-3 hover:shadow-md transition-all">
    {/* Logo circle */}
    <div className="flex w-6 h-6 items-center justify-center rounded-full bg-gray-100 shrink-0 overflow-hidden">
      {quote.logo ? (
        <img
          src={quote.logo}
          alt={`${quote.displaySymbol} logo`}
          className="w-3.5 h-3.5 object-contain"
          loading="lazy"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      ) : (
        <span className="text-[9px] font-bold text-gray-600">
          {quote.displaySymbol.charAt(0)}
        </span>
      )}
    </div>

    {/* Symbol */}
    <span className="text-[11px] font-bold text-gray-800 leading-none">
      {quote.displaySymbol}
    </span>

    {/* Change arrow + percent */}
    <div className={`ml-0.5 flex items-center gap-0.5 ${quote.isUp ? "text-green-600" : "text-red-500"}`}>
      <span className="text-[9px]">{quote.isUp ? "▲" : "▼"}</span>
      <span className={`text-[10px] font-semibold ${isLoading ? "animate-pulse" : ""}`}>
        {Math.abs(quote.percentChange).toFixed(1)}%
      </span>
    </div>
  </div>
);

interface DesktopMenuItem {
  icon: string;
  label: string;
  path: string;
  subtitle?: string;
  highlight?: boolean;
}

const DESKTOP_MENU_ITEMS: DesktopMenuItem[] = [
  { icon: "home", label: "Home", path: "/" },
  { icon: "menu_book", label: "Our Philosophy", path: "/philosophy" },
  { icon: "pie_chart", label: "Fund A", path: "/discover-fund-a" },
  { icon: "groups", label: "Community", path: "/community" },
  { icon: "verified_user", label: "KYC Studio Alpha", path: "/kyc" },
  {
    icon: "lock",
    label: "Unlock 300K Coins",
    subtitle: "$1 or use coupon code",
    path: "/unlock-coins",
    highlight: true,
  },
  { icon: "mail", label: "Contact", path: "/contact" },
  { icon: "help", label: "FAQ", path: "/faq" },
];

interface HushhTechHeaderProps {
  /** Show the stock ticker strip below header (default: true) */
  showTicker?: boolean;
  /** Extra classes on the header element */
  className?: string;
}

const HushhTechHeader: React.FC<HushhTechHeaderProps> = ({
  showTicker = true,
  className = "",
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDesktopMenuOpen, setIsDesktopMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { status, signOut } = useAuthSession();
  const isAuthenticated = status === "authenticated";

  // Fetch real-time stock quotes (refreshes every 2 minutes)
  const { quotes, loading: quotesLoading, lastUpdated } = useStockQuotes(120000);

  useEffect(() => {
    if (!isDesktopMenuOpen) return;

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDesktopMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [isDesktopMenuOpen]);

  const handleDesktopNavigate = (path: string) => {
    setIsDesktopMenuOpen(false);
    navigate(path);
  };

  const handleDesktopLogout = async () => {
    setIsDesktopMenuOpen(false);
    await signOut();
    navigate("/login");
  };

  return (
    <>
      {/* Fixed header — always pinned to top */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-white shadow-sm ${className}`}
        ref={menuRef}
      >
        {/* ── Top bar: Logo + Hamburger ── */}
        <div className="px-6 py-4 flex justify-between items-center">
          {/* Logo + Brand */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={hushhLogo}
                alt="Hushh Logo"
                className="w-11 h-11 object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[18px] font-bold tracking-tight text-gray-900">
                hushh
              </span>
              <span className="text-[11px] font-medium tracking-[0.08em] text-gray-400 uppercase">
                Technologies
              </span>
            </div>
          </div>

          {/* Hamburger menu button */}
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="w-10 h-10 rounded-full bg-black flex items-center justify-center hover:bg-black/80 transition-colors lg:hidden"
            aria-label="Open menu"
            tabIndex={0}
          >
            <span className="material-symbols-outlined text-white !text-[1.2rem]">
              menu
            </span>
          </button>

          <button
            onClick={() => setIsDesktopMenuOpen((prev) => !prev)}
            className="hidden lg:flex w-10 h-10 rounded-full bg-black items-center justify-center hover:bg-black/80 transition-colors"
            aria-label="Open desktop menu"
            aria-expanded={isDesktopMenuOpen}
            tabIndex={0}
          >
            <span className="material-symbols-outlined text-white !text-[1.2rem]">
              menu
            </span>
          </button>
        </div>

        {/* ── Stock Ticker Strip — below header nav ── */}
        {showTicker && (
          <section className="relative w-full bg-[#F8F9FA] py-2 border-t border-b border-gray-200">
            {/* Fade-masked marquee */}
            <div className="hushh-ticker-mask relative flex w-full overflow-hidden">
              <div className="hushh-ticker-track flex items-center gap-2.5 px-3">
                {/* First set */}
                {quotes.map((quote, idx) => (
                  <TickerChip
                    key={`a-${quote.symbol}-${idx}`}
                    quote={quote}
                    isLoading={quotesLoading && quotes.length === 0}
                  />
                ))}
                {/* Duplicate for seamless loop */}
                {quotes.map((quote, idx) => (
                  <TickerChip
                    key={`b-${quote.symbol}-${idx}`}
                    quote={quote}
                    isLoading={quotesLoading && quotes.length === 0}
                  />
                ))}
              </div>
            </div>

            {/* Live indicator dot */}
            {lastUpdated && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[9px] font-medium text-gray-400">
                  {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            )}
          </section>
        )}
      </header>

      {/* Desktop overlay + bright ladder menu */}
      <div
        className={`hidden lg:block fixed inset-0 z-[65] transition-opacity duration-300 ${
          isDesktopMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isDesktopMenuOpen}
      >
        <button
          type="button"
          aria-label="Close desktop menu overlay"
          onClick={() => setIsDesktopMenuOpen(false)}
          className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
        />
      </div>

      <div
        className={`hidden lg:block fixed right-6 top-[4.5rem] z-[75] w-[46rem] max-w-[calc(100vw-3rem)] rounded-2xl border border-gray-200 bg-white shadow-2xl p-5 transition-all duration-300 origin-top-right ${
          isDesktopMenuOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
        }`}
        aria-hidden={!isDesktopMenuOpen}
      >
        <div className="space-y-3 rounded-xl bg-white">
          <div className="grid grid-cols-2 gap-2">
            {DESKTOP_MENU_ITEMS.map((item, idx) => (
              <button
                key={item.path}
                onClick={() => handleDesktopNavigate(item.path)}
                className={`group w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 border transition-all duration-300 ${
                  item.highlight
                    ? "col-span-2 bg-hushh-blue/5 border-hushh-blue/20 hover:bg-hushh-blue/10"
                    : "border-gray-100 hover:border-hushh-blue/20 hover:bg-hushh-blue/5 hover:-translate-y-0.5"
                } ${isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}
                style={{ transitionDelay: `${idx * 45}ms` }}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                  item.highlight
                    ? "bg-white border border-hushh-blue/20"
                    : "bg-gray-50 border border-transparent group-hover:bg-hushh-blue/10 group-hover:border-hushh-blue/20"
                }`}>
                  <span className={`material-symbols-outlined !text-[1.05rem] transition-colors ${
                    item.highlight
                      ? "text-hushh-blue"
                      : "text-gray-500 group-hover:text-hushh-blue"
                  }`}>
                    {item.icon}
                  </span>
                </div>
                <span className="flex flex-col leading-tight">
                  <span className={`text-sm font-medium transition-colors ${
                    item.highlight
                      ? "text-gray-900"
                      : "text-gray-900 group-hover:text-hushh-blue"
                  }`}>
                    {item.label}
                  </span>
                  {item.subtitle && (
                    <span className="text-[11px] text-gray-500 mt-0.5">
                      {item.subtitle}
                    </span>
                  )}
                </span>
                {item.highlight && (
                  <span className="ml-auto material-symbols-outlined text-hushh-blue/40 !text-[1rem]">
                    arrow_forward
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="h-px bg-gray-100 my-2" />

          {isAuthenticated ? (
            <>
              <button
                onClick={() => handleDesktopNavigate("/hushh-user-profile")}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-hushh-blue/5 transition-all duration-300 ${
                  isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${DESKTOP_MENU_ITEMS.length * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-gray-500">person</span>
                <span className="text-sm font-medium text-gray-900">View Profile</span>
              </button>
              <button
                onClick={() => void handleDesktopLogout()}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-red-50 transition-all duration-300 ${
                  isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${(DESKTOP_MENU_ITEMS.length + 1) * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-red-400">logout</span>
                <span className="text-sm font-medium text-red-500">Log Out</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => handleDesktopNavigate("/login")}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-hushh-blue/5 transition-all duration-300 ${
                  isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${DESKTOP_MENU_ITEMS.length * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-gray-500">login</span>
                <span className="text-sm font-medium text-gray-900">Log In</span>
              </button>
              <button
                onClick={() => handleDesktopNavigate("/signup")}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-hushh-blue/5 transition-all duration-300 ${
                  isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${(DESKTOP_MENU_ITEMS.length + 1) * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-gray-500">person_add</span>
                <span className="text-sm font-medium text-gray-900">Sign Up</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Spacer — prevents content from hiding behind the fixed header */}
      {/* Nav bar ~72px + ticker strip ~49px = ~121px when ticker shown */}
      <div className={showTicker ? "h-[121px]" : "h-[72px]"} />

      {/* Navigation Drawer */}
      <HushhTechNavDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      {/* Ticker animation styles */}
      <style>{`
        .hushh-ticker-mask {
          mask-image: linear-gradient(to right, transparent, black 4%, black 96%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 4%, black 96%, transparent);
        }
        .hushh-ticker-track {
          display: flex;
          animation: hushh-ticker-scroll 45s linear infinite;
          width: max-content;
        }
        @keyframes hushh-ticker-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .hushh-ticker-mask:hover .hushh-ticker-track {
          animation-play-state: paused;
        }
      `}</style>
    </>
  );
};

export default HushhTechHeader;
