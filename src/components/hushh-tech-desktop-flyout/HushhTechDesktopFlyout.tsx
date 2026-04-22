/**
 * Desktop-only flyout navigation (matches home HushhTechHeader menu).
 * Mobile uses HushhTechNavDrawer from the parent.
 */
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthSession } from "../../auth/AuthSessionProvider";

export interface HushhDesktopFlyoutItem {
  icon: string;
  label: string;
  path: string;
  subtitle?: string;
  highlight?: boolean;
}

export const HUSHH_DESKTOP_FLYOUT_ITEMS: HushhDesktopFlyoutItem[] = [
  { icon: "home", label: "Home", path: "/" },
  { icon: "menu_book", label: "Our Philosophy", path: "/about/philosophy" },
  { icon: "pie_chart", label: "Fund A", path: "/discover-fund-a" },
  { icon: "groups", label: "Community", path: "/community" },
  { icon: "diversity_3", label: "Leadership Team", path: "/about/leadership" },
  { icon: "verified_user", label: "KYC Studio Alpha", path: "/a2a-playground" },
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

/** z-index: site Navbar is z-[999]; HushhTechHeader is z-50 */
export type HushhDesktopFlyoutStack = "withLowHeader" | "aboveSiteNavbar";

interface HushhTechDesktopFlyoutProps {
  isOpen: boolean;
  onClose: () => void;
  panelTopClassName?: string;
  stack: HushhDesktopFlyoutStack;
}

export function HushhTechDesktopFlyout({
  isOpen,
  onClose,
  panelTopClassName = "top-[4.5rem]",
  stack,
}: HushhTechDesktopFlyoutProps) {
  const navigate = useNavigate();
  const { status, signOut } = useAuthSession();
  const isAuthenticated = status === "authenticated";

  const overlayZ = stack === "aboveSiteNavbar" ? "z-[1000]" : "z-[65]";
  const panelZ = stack === "aboveSiteNavbar" ? "z-[1010]" : "z-[75]";

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [isOpen, onClose]);

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  const handleLogout = async () => {
    onClose();
    await signOut();
    navigate("/login");
  };

  return (
    <>
      <div
        className={`hidden lg:block fixed inset-0 ${overlayZ} transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isOpen}
      >
        <button
          type="button"
          aria-label="Close desktop menu overlay"
          onClick={onClose}
          className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
        />
      </div>

      <div
        className={`hidden lg:block fixed right-6 ${panelTopClassName} ${panelZ} w-[46rem] max-w-[calc(100vw-3rem)] rounded-2xl border border-gray-200 bg-white shadow-2xl p-5 transition-all duration-300 origin-top-right ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
        }`}
        aria-hidden={!isOpen}
      >
        <div className="space-y-3 rounded-xl bg-white">
          <div className="grid grid-cols-2 gap-2">
            {HUSHH_DESKTOP_FLYOUT_ITEMS.map((item, idx) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavigate(item.path)}
                className={`group w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 border transition-all duration-300 ${
                  item.highlight
                    ? "col-span-2 bg-hushh-blue/5 border-hushh-blue/20 hover:bg-hushh-blue/10"
                    : "border-gray-100 hover:border-hushh-blue/20 hover:bg-hushh-blue/5 hover:-translate-y-0.5"
                } ${isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}
                style={{ transitionDelay: `${idx * 45}ms` }}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    item.highlight
                      ? "bg-white border border-hushh-blue/20"
                      : "bg-gray-50 border border-transparent group-hover:bg-hushh-blue/10 group-hover:border-hushh-blue/20"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined !text-[1.05rem] transition-colors ${
                      item.highlight
                        ? "text-hushh-blue"
                        : "text-gray-500 group-hover:text-hushh-blue"
                    }`}
                  >
                    {item.icon}
                  </span>
                </div>
                <span className="flex flex-col leading-tight">
                  <span
                    className={`text-sm font-medium transition-colors ${
                      item.highlight
                        ? "text-gray-900"
                        : "text-gray-900 group-hover:text-hushh-blue"
                    }`}
                  >
                    {item.label}
                  </span>
                  {item.subtitle && (
                    <span className="text-[11px] text-gray-500 mt-0.5">{item.subtitle}</span>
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
                type="button"
                onClick={() => handleNavigate("/hushh-user-profile")}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-hushh-blue/5 transition-all duration-300 ${
                  isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${HUSHH_DESKTOP_FLYOUT_ITEMS.length * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-gray-500">person</span>
                <span className="text-sm font-medium text-gray-900">View Profile</span>
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-red-50 transition-all duration-300 ${
                  isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                style={{ transitionDelay: `${(HUSHH_DESKTOP_FLYOUT_ITEMS.length + 1) * 45}ms` }}
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-red-400">logout</span>
                <span className="text-sm font-medium text-red-500">Log Out</span>
              </button>
            </>
          ) : (
            <div
              className={`flex flex-row gap-2 ${
                isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
              } transition-all duration-300`}
              style={{ transitionDelay: `${HUSHH_DESKTOP_FLYOUT_ITEMS.length * 45}ms` }}
            >
              <button
                type="button"
                onClick={() => handleNavigate("/login")}
                className="flex-1 min-w-0 flex items-center justify-center gap-2 rounded-xl px-3 py-3 border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-gray-500 shrink-0">login</span>
                <span className="text-sm font-medium text-gray-900 truncate">Log In</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("/signup")}
                className="flex-1 min-w-0 flex items-center justify-center gap-2 rounded-xl px-3 py-3 bg-hushh-blue/10 border border-hushh-blue/20 hover:bg-hushh-blue/15 transition-colors"
              >
                <span className="material-symbols-outlined !text-[1.05rem] text-hushh-blue shrink-0">person_add</span>
                <span className="text-sm font-medium text-gray-900 truncate">Sign Up</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
