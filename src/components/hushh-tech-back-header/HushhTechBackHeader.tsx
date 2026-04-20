/**
 * HushhTechBackHeader — Reusable sticky header with back button
 * Left: square back arrow button.
 * Right: configurable — "label" (e.g. FAQs) OR "hamburger" (black ≡ opens nav drawer).
 *
 * Usage:
 *   <HushhTechBackHeader onBackClick={() => navigate(-1)} rightLabel="FAQs" />
 *   <HushhTechBackHeader onBackClick={() => navigate(-1)} rightType="hamburger" />
 *   <HushhTechBackHeader onBackClick={() => navigate(-1)} showRightButton={false} />
 */
import React, { useEffect, useState } from "react";
import HushhTechNavDrawer from "../hushh-tech-nav-drawer/HushhTechNavDrawer";
import HushhTechFaqSheet from "../hushh-tech-faq-sheet/HushhTechFaqSheet";
import { useNavigate } from "react-router-dom";
import { useAuthSession } from "../../auth/AuthSessionProvider";

interface HushhTechBackHeaderProps {
  /** Callback when back arrow is clicked */
  onBackClick?: () => void;
  /** Right button type: "label" shows text, "hamburger" shows ≡ icon */
  rightType?: "label" | "hamburger";
  /** Label for the right-side button (only used when rightType="label") */
  rightLabel?: string;
  /** Callback when right button is clicked (only used when rightType="label") */
  onRightClick?: () => void;
  /** Whether to show the right button (default: true) */
  showRightButton?: boolean;
  /** Extra classes on the root container */
  className?: string;
}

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

const HushhTechBackHeader: React.FC<HushhTechBackHeaderProps> = ({
  onBackClick,
  rightType = "label",
  rightLabel = "FAQs",
  onRightClick,
  showRightButton = true,
  className = "",
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDesktopMenuOpen, setIsDesktopMenuOpen] = useState(false);
  const [isFaqOpen, setIsFaqOpen] = useState(false);
  const navigate = useNavigate();
  const { status, signOut } = useAuthSession();
  const isAuthenticated = status === "authenticated";

  useEffect(() => {
    if (!isDesktopMenuOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsDesktopMenuOpen(false);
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
      <header
        className={`px-6 py-6 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur-md z-40 max-w-5xl mx-auto w-full ${className}`}
      >
        {/* Back button */}
        <button
          onClick={onBackClick}
          className="w-10 h-10 border border-black flex items-center justify-center hover:bg-gray-50 transition-colors"
          aria-label="Go back"
          tabIndex={0}
        >
          <span className="material-symbols-outlined text-gray-900 text-[20px] font-light">
            west
          </span>
        </button>

        {/* Right action button */}
        {showRightButton && rightType === "hamburger" && (
          <>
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
          </>
        )}

        {showRightButton && rightType === "label" && (
          <button
            onClick={onRightClick ?? (rightLabel?.toLowerCase() === "faqs" ? () => setIsFaqOpen(true) : undefined)}
            className="h-10 px-5 border border-black text-[11px] font-bold tracking-widest uppercase text-gray-900 hover:bg-black hover:text-white transition-colors flex items-center justify-center"
            aria-label={rightLabel}
            tabIndex={0}
          >
            {rightLabel}
          </button>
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
                    item.highlight ? "text-hushh-blue" : "text-gray-500 group-hover:text-hushh-blue"
                  }`}>
                    {item.icon}
                  </span>
                </div>
                <span className="flex flex-col leading-tight">
                  <span className={`text-sm font-medium transition-colors ${
                    item.highlight ? "text-gray-900" : "text-gray-900 group-hover:text-hushh-blue"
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
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleDesktopNavigate("/hushh-user-profile")}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 border border-gray-100 hover:border-hushh-blue/20 hover:bg-hushh-blue/5 transition-all duration-300 ${
                  isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${DESKTOP_MENU_ITEMS.length * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-gray-500">person</span>
                <span className="text-sm font-medium text-gray-900">View Profile</span>
              </button>
              <button
                onClick={() => void handleDesktopLogout()}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 border border-red-100 hover:bg-red-50 transition-all duration-300 ${
                  isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${(DESKTOP_MENU_ITEMS.length + 1) * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-red-400">logout</span>
                <span className="text-sm font-medium text-red-500">Log Out</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleDesktopNavigate("/login")}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 border border-gray-100 hover:border-hushh-blue/20 hover:bg-hushh-blue/5 transition-all duration-300 ${
                  isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${DESKTOP_MENU_ITEMS.length * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-gray-500">login</span>
                <span className="text-sm font-medium text-gray-900">Log In</span>
              </button>
              <button
                onClick={() => handleDesktopNavigate("/signup")}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 border border-gray-100 hover:border-hushh-blue/20 hover:bg-hushh-blue/5 transition-all duration-300 ${
                  isDesktopMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${(DESKTOP_MENU_ITEMS.length + 1) * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-gray-500">person_add</span>
                <span className="text-sm font-medium text-gray-900">Sign Up</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Nav Drawer — only rendered when hamburger type */}
      {rightType === "hamburger" && (
        <HushhTechNavDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />
      )}

      {/* FAQ Bottom Sheet — auto-wired when rightLabel is "FAQs" */}
      <HushhTechFaqSheet
        isOpen={isFaqOpen}
        onClose={() => setIsFaqOpen(false)}
      />
    </>
  );
};

export default HushhTechBackHeader;
