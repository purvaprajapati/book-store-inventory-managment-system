import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { AuthLayout } from "../layouts/AuthLayout";
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn } from "react-icons/fi";

export const Login = () => {
  const { login } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Form simple validation
    if (!email || !password) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }

    setTimeout(() => {
      const res = login(email, password, rememberMe);
      if (res.success) {
        navigate("/");
      } else {
        setError(res.error);
        setLoading(false);
      }
    }, 600); // simulated slight latency
  };

  // Shortcut login handlers for swift demonstration!
  const loadCredentials = (role) => {
    if (role === "admin") {
      setEmail("admin@bima.com");
      setPassword("password123");
    } else {
      setEmail("staff@bima.com");
      setPassword("password123");
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-xs font-semibold dark:bg-rose-950/20 dark:border-rose-900/30">
            {error}
          </div>
        )}

        {/* Email Input */}
        <div>
          <label htmlFor="email" className="block text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-widest mb-1.5">
            Email Address
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <FiMail className="h-4.5 w-4.5" />
            </div>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all dark:text-white"
              placeholder="e.g. admin@bima.com"
              required
            />
          </div>
        </div>

        {/* Password Input */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="password" className="block text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-widest">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-bold text-brand-600 hover:text-brand-500 dark:text-brand-400"
            >
              Forgot?
            </Link>
          </div>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <FiLock className="h-4.5 w-4.5" />
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full pl-10 pr-10 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all dark:text-white"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Remember Me Check */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 transition-all cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2 block text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-pointer select-none">
              Remember me
            </label>
          </div>
        </div>

        {/* Login Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 disabled:bg-slate-450 dark:disabled:bg-slate-800 transition-all shadow-lg shadow-brand-500/20 active:scale-[0.98]"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <FiLogIn className="w-4 h-4" />
              Sign In to BIMA
            </>
          )}
        </button>
      </form>

      {/* Demo shortcuts widgets */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-850">
        <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500 text-center mb-2.5">
          Demo Quick Sign In
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => loadCredentials("admin")}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors cursor-pointer text-slate-650 dark:text-slate-300"
          >
            Admin Manager
          </button>
          <button
            onClick={() => loadCredentials("staff")}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors cursor-pointer text-slate-650 dark:text-slate-300"
          >
            Staff Cashier
          </button>
        </div>
      </div>

      <div className="text-center pt-2">
        <p className="text-xs text-slate-500">
          Don't have a record?{" "}
          <Link to="/signup" className="font-bold text-brand-600 hover:underline">
            Request Register
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};
