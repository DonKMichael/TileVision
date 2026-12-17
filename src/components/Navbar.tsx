import React, { useState, useRef, useEffect } from "react";
import { Heart, Menu, X, User, ShieldCheck, LogOut, ChevronDown, Grid2X2, Lock } from "lucide-react";
import { DemoUser, PageRoute } from "../types/tile";

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  compareCount: number;
  wishlistCount: number;
  user: DemoUser | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  compareCount,
  wishlistCount,
  user,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems: Array<{ label: string; route: PageRoute }> = [
    { label: "Home", route: "home" },
    { label: "Explore Tiles", route: "explore" },
    { label: "Room Designs", route: "rooms" },
    { label: "AI Discovery", route: "ai-discovery" },
    { label: "Virtual Visualizer", route: "visualizer" },
    {
      label: compareCount > 0 ? `Compare (${compareCount})` : "Compare",
      route: "compare",
    },
  ];

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    setProfileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-40 bg-[#292827] text-[#F4EEE2] border-b border-[#8F8C83]/25">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav("home")}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B69A63] rounded cursor-pointer"
        >
          <span className="w-7 h-7 rounded bg-[#B69A63]/15 border border-[#B69A63]/50 flex items-center justify-center text-[#B69A63]">
            <Grid2X2 className="w-4 h-4" />
          </span>
          <span className="font-display text-2xl font-semibold tracking-tight text-[#F4EEE2]">
            Tile<span className="text-[#B69A63]">Vision</span>
          </span>
        </button>

        {/* Zone 2: Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const active = currentPage === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#B69A63] cursor-pointer ${
                  active
                    ? "text-[#B69A63] border-[#B69A63]"
                    : "text-[#F4EEE2]/85 border-transparent hover:text-[#F4EEE2] hover:border-[#D8C9AE]/40"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions & Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav("wishlist")}
            aria-label={`Saved tiles wishlist (${wishlistCount})`}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#B69A63] cursor-pointer ${
              currentPage === "wishlist"
                ? "bg-[#B69A63]/20 text-[#B69A63]"
                : "text-[#F4EEE2]/80 hover:text-[#F4EEE2] hover:bg-white/5"
            }`}
          >
            <Heart className="w-4 h-4" />
            <span className="tabular-nums">{wishlistCount}</span>
          </button>

          {!user ? (
            <button
              type="button"
              onClick={() => handleNav("auth")}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B69A63] text-[#292827] text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#c5aa73] transition-colors focus-visible:outline-2 focus-visible:outline-[#F4EEE2] cursor-pointer"
            >
              Login / Sign Up
            </button>
          ) : null}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-label="User profile and workspace menu"
              className="inline-flex items-center gap-2 px-2.5 py-2 rounded-lg border border-[#8F8C83]/35 text-[#F4EEE2] hover:border-[#B69A63] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B69A63] cursor-pointer"
            >
              {isAdmin ? (
                <ShieldCheck className="w-4 h-4 text-[#B69A63]" />
              ) : (
                <User className="w-4 h-4 text-[#B69A63]" />
              )}
              {user ? (
                <span className="hidden xl:inline text-xs font-medium max-w-[120px] truncate">
                  {user.fullName}
                </span>
              ) : null}
              <ChevronDown className="w-3.5 h-3.5 text-[#8F8C83]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#FAF6EE] text-[#292827] rounded-xl border border-[#D8C9AE] shadow-xl py-2 z-50">
                <div className="px-4 py-2.5 border-b border-[#D8C9AE]/60">
                  {user ? (
                    <>
                      <p className="text-sm font-semibold truncate">{user.fullName}</p>
                      <p className="text-xs text-[#8F8C83] truncate">
                        {isAdmin ? "Showroom Admin" : "Studio Member"} · {user.email}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold">Open Guest Access</p>
                      <p className="text-xs text-[#8F8C83]">All discovery tools active</p>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleNav("wishlist")}
                  className="w-full px-4 py-2.5 text-left text-sm flex items-center justify-between hover:bg-[#F4EEE2] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-[#B69A63]" />
                    Saved Wishlist
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[#8F8C83]">
                    {wishlistCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNav("admin")}
                  className="w-full px-4 py-2.5 text-left text-sm flex items-center justify-between hover:bg-[#F4EEE2] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {isAdmin ? (
                      <ShieldCheck className="w-4 h-4 text-[#B69A63]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#8F8C83]" />
                    )}
                    Admin Dashboard
                  </span>
                  <span className="text-[11px] text-[#8F8C83]">
                    {isAdmin ? "Unlocked" : "Admin Login"}
                  </span>
                </button>

                {!user ? (
                  <button
                    type="button"
                    onClick={() => handleNav("auth")}
                    className="w-full px-4 py-2.5 text-left text-sm font-semibold text-[#292827] hover:bg-[#F4EEE2] border-t border-[#D8C9AE]/60 transition-colors cursor-pointer"
                  >
                    User & Admin Login
                  </button>
                ) : (
                  <>
                    {!isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleNav("auth")}
                        className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#B69A63] hover:bg-[#F4EEE2] border-t border-[#D8C9AE]/60 transition-colors cursor-pointer"
                      >
                        Switch to Admin Login
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onLogout();
                        setProfileOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-[#8F8C83] hover:text-[#292827] hover:bg-[#F4EEE2] border-t border-[#D8C9AE]/60 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#F4EEE2] hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#292827] border-t border-[#8F8C83]/25 px-4 py-4 space-y-1.5 max-h-[82vh] overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`w-full text-left px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                currentPage === item.route
                  ? "bg-[#B69A63]/20 text-[#B69A63]"
                  : "text-[#F4EEE2]/85 hover:bg-white/5"
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav("wishlist")}
            className="w-full text-left px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium text-[#F4EEE2]/85 hover:bg-white/5 flex items-center justify-between"
          >
            <span>Wishlist</span>
            <span className="font-mono tabular-nums text-xs text-[#B69A63]">{wishlistCount}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav("admin")}
            className="w-full text-left px-3.5 py-3 min-h-[44px] rounded-lg text-sm font-medium text-[#F4EEE2]/85 hover:bg-white/5 flex items-center justify-between"
          >
            <span>Admin Dashboard</span>
            <span className="text-xs text-[#B69A63]">{isAdmin ? "Unlocked" : "Login Required"}</span>
          </button>
          {!user ? (
            <button
              type="button"
              onClick={() => handleNav("auth")}
              className="w-full mt-2 px-4 py-3 min-h-[44px] rounded-lg bg-[#B69A63] text-[#292827] text-sm font-semibold text-center"
            >
              Login / Sign Up
            </button>
          ) : (
            <div className="pt-2 mt-2 border-t border-[#8F8C83]/25 space-y-1.5">
              {!isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNav("auth")}
                  className="w-full text-left px-3.5 py-3 min-h-[44px] rounded-lg text-xs font-semibold text-[#B69A63] hover:bg-white/5"
                >
                  Switch to Admin Login
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setMobileOpen(false);
                }}
                className="w-full text-left px-3.5 py-3 min-h-[44px] rounded-lg text-sm text-[#D8C9AE] hover:bg-white/5 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out ({user.fullName})</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
