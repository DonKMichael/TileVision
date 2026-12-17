import React, { useState } from "react";
import { Eye, EyeOff, AlertCircle, CheckCircle2, ShieldCheck, KeyRound, User } from "lucide-react";
import { DemoUser } from "../types/tile";

export const DEMO_USER_CREDENTIALS = {
  fullName: "Ananya Sharma",
  email: "ananya.sharma@tilevision.demo",
  password: "StudioUser123!",
};

export const DEMO_ADMIN_CREDENTIALS = {
  fullName: "Vikram Mehta (Showroom Admin)",
  email: "admin@tilevision.demo",
  password: "AdminVault2026!",
};

interface AuthPageProps {
  currentUser: DemoUser | null;
  defaultTab?: "login" | "signup" | "admin";
  onAuthSuccess: (user: DemoUser) => void;
  onLogout: () => void;
  onGoToAdmin?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  currentUser,
  defaultTab = "login",
  onAuthSuccess,
  onLogout,
  onGoToAdmin,
}) => {
  const [mode, setMode] = useState<"login" | "signup" | "admin">(defaultTab);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");

  const switchMode = (next: "login" | "signup" | "admin") => {
    setMode(next);
    setError("");
    setPassword("");
    setConfirmPassword("");
  };

  const fillDemoUser = () => {
    setError("");
    setMode("login");
    setEmail(DEMO_USER_CREDENTIALS.email);
    setPassword(DEMO_USER_CREDENTIALS.password);
  };

  const fillDemoAdmin = () => {
    setError("");
    setMode("admin");
    setEmail(DEMO_ADMIN_CREDENTIALS.email);
    setPassword(DEMO_ADMIN_CREDENTIALS.password);
  };

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedEmail = email.trim().toLowerCase();

    if (mode === "admin") {
      if (
        trimmedEmail !== DEMO_ADMIN_CREDENTIALS.email.toLowerCase() ||
        password !== DEMO_ADMIN_CREDENTIALS.password
      ) {
        setError(
          `Invalid Admin credentials. Use the demo Admin login (${DEMO_ADMIN_CREDENTIALS.email} / ${DEMO_ADMIN_CREDENTIALS.password}).`
        );
        return;
      }

      onAuthSuccess({
        id: `admin-${Date.now()}`,
        fullName: DEMO_ADMIN_CREDENTIALS.fullName,
        email: DEMO_ADMIN_CREDENTIALS.email,
        role: "admin",
        joinedAt: new Date().toLocaleDateString(),
      });
      return;
    }

    if (mode === "signup" && fullName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (trimmedEmail === DEMO_ADMIN_CREDENTIALS.email.toLowerCase()) {
      setError("Please sign in via the dedicated Admin Login tab for administrator access.");
      return;
    }

    const displayName =
      mode === "signup"
        ? fullName.trim()
        : trimmedEmail === DEMO_USER_CREDENTIALS.email.toLowerCase()
        ? DEMO_USER_CREDENTIALS.fullName
        : trimmedEmail.split("@")[0].replace(/[._-]/g, " ");

    onAuthSuccess({
      id: `user-${Date.now()}`,
      fullName: displayName,
      email: trimmedEmail,
      role: "user",
      joinedAt: new Date().toLocaleDateString(),
    });
  };

  if (currentUser && mode !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-8 text-center space-y-5">
          {currentUser.role === "admin" ? (
            <ShieldCheck className="w-10 h-10 text-[#B69A63] mx-auto" />
          ) : (
            <CheckCircle2 className="w-10 h-10 text-[#6B7F64] mx-auto" />
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
              {currentUser.role === "admin" ? "Showroom Administrator Session" : "Studio Member Session"}
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#292827] mt-1">
              Signed in as {currentUser.fullName}
            </h1>
            <p className="text-sm text-[#8F8C83] mt-1">{currentUser.email}</p>
          </div>

          <p className="text-xs text-[#292827]/75 bg-[#F4EEE2] border border-[#D8C9AE] rounded-lg p-3.5 leading-relaxed">
            {currentUser.role === "admin"
              ? "Administrator privileges are active. You can manage tiles, partner brands, room categories, and uploaded imagery."
              : "Demo User session active. You can browse freely, save wishlists, compare tiles, or switch to Admin Login to manage showroom collections."}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {currentUser.role === "admin" && onGoToAdmin ? (
              <button
                type="button"
                onClick={onGoToAdmin}
                className="px-5 py-3 rounded-xl bg-[#292827] text-[#F4EEE2] text-sm font-semibold hover:bg-[#3a3836] transition-colors cursor-pointer"
              >
                Open Admin Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => switchMode("admin")}
                className="px-5 py-3 rounded-xl border border-[#B69A63] text-[#292827] text-sm font-semibold hover:bg-[#F4EEE2] transition-colors cursor-pointer"
              >
                Switch to Admin Login
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="px-5 py-3 rounded-xl border border-[#D8C9AE] text-sm font-semibold text-[#8F8C83] hover:text-[#292827] transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
            TileVision Studio Access · Demo Accounts
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#292827]">
            {mode === "admin"
              ? "Administrator Sign-In"
              : mode === "login"
              ? "Studio Member Login"
              : "Create a Studio Account"}
          </h1>
          <p className="text-sm text-[#292827]/75 leading-relaxed">
            {mode === "admin"
              ? "Admin authentication is required to add or edit room categories, partner brands, and catalogue tiles."
              : "Signing in as a user is optional—all browsing, AI discovery, comparison, and visualizer tools remain open to guests."}
          </p>
        </div>

        {/* 3-Tab Switcher: User Login | User Sign Up | Admin Login */}
        <div className="grid grid-cols-3 p-1 bg-[#F4EEE2] border border-[#D8C9AE] rounded-xl gap-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              mode === "login" ? "bg-[#292827] text-[#F4EEE2]" : "text-[#292827]/75 hover:text-[#292827]"
            }`}
          >
            User Login
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              mode === "signup" ? "bg-[#292827] text-[#F4EEE2]" : "text-[#292827]/75 hover:text-[#292827]"
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => switchMode("admin")}
            className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              mode === "admin" ? "bg-[#292827] text-[#B69A63]" : "text-[#292827]/75 hover:text-[#292827]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Admin Login</span>
          </button>
        </div>

        {/* Demo Credentials Box */}
        <div className="bg-[#F4EEE2] border border-[#D8C9AE] rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#292827]">
              {mode === "admin" ? (
                <KeyRound className="w-3.5 h-3.5 text-[#B69A63]" />
              ) : (
                <User className="w-3.5 h-3.5 text-[#B69A63]" />
              )}
              <span>{mode === "admin" ? "Demo Admin Credentials" : "Demo User Credentials"}</span>
            </span>
            <button
              type="button"
              onClick={mode === "admin" ? fillDemoAdmin : fillDemoUser}
              className="px-3 py-1.5 rounded-lg bg-[#292827] text-[#F4EEE2] text-[11px] font-semibold hover:bg-[#3a3836] transition-colors cursor-pointer"
            >
              {mode === "admin" ? "Fill Demo Admin" : "Fill Demo User"}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-[#292827]/85">
            <p className="truncate">
              Email:{" "}
              <span className="text-[#292827] font-semibold">
                {mode === "admin" ? DEMO_ADMIN_CREDENTIALS.email : DEMO_USER_CREDENTIALS.email}
              </span>
            </p>
            <p className="truncate">
              Password:{" "}
              <span className="text-[#292827] font-semibold">
                {mode === "admin" ? DEMO_ADMIN_CREDENTIALS.password : DEMO_USER_CREDENTIALS.password}
              </span>
            </p>
          </div>
        </div>

        {/* Demo Notice */}
        <div className="flex items-start gap-2.5 text-xs text-[#8F8C83]">
          <AlertCircle className="w-4 h-4 text-[#B69A63] shrink-0 mt-0.5" />
          <span>
            Demo authentication stored locally in your browser. Standard users enjoy full storefront access, while Admin credentials unlock showroom catalogue management.
          </span>
        </div>

        <form onSubmit={validateAndSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-[#292827] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ananya Sharma"
                className="w-full rounded-xl border border-[#D8C9AE] bg-[#F4EEE2] px-4 py-3 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#292827] mb-1.5">
              {mode === "admin" ? "Admin Email Address" : "Email Address"}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={mode === "admin" ? DEMO_ADMIN_CREDENTIALS.email : "studio@example.com"}
              className="w-full rounded-xl border border-[#D8C9AE] bg-[#F4EEE2] px-4 py-3 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292827] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "admin" ? "Enter admin password" : "Minimum 6 characters"}
                className="w-full rounded-xl border border-[#D8C9AE] bg-[#F4EEE2] pl-4 pr-11 py-3 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8F8C83] hover:text-[#292827] p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-[#292827] mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-[#D8C9AE] bg-[#F4EEE2] pl-4 pr-11 py-3 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8F8C83] hover:text-[#292827] p-1 cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#292827] text-[#F4EEE2] text-sm font-semibold hover:bg-[#3a3836] transition-colors cursor-pointer"
          >
            {mode === "admin"
              ? "Sign In to Admin Console"
              : mode === "login"
              ? "Login as Studio User"
              : "Create Studio Account"}
          </button>
        </form>
      </div>
    </div>
  );
};
