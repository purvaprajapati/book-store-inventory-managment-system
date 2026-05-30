import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../layouts/AuthLayout";
import { FiMail, FiArrowLeft, FiSend } from "react-icons/fi";

export const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 800);
  };

  if (submitted) {
    return (
      <AuthLayout>
        <div className="text-center py-4 space-y-4 animate-slide-in">
          <div className="mx-auto flex items-center justify-center w-14 h-14 rounded-full bg-brand-50 dark:bg-brand-950/20 text-brand-500 border border-brand-100 dark:border-brand-900/35 shadow-lg">
            <FiSend className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Reset Link Dispatched</h3>
          <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
            A password recovery link has been mock-dispatched to <strong>{email}</strong>. For demonstration purposes, you can login directly using any password with valid employee credentials.
          </p>
          <div className="pt-2">
            <Link
              to="/login"
              className="inline-flex justify-center items-center gap-2 py-2.5 px-6 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/20"
            >
              Return to Login
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="space-y-4">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-650 dark:hover:text-slate-200"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          Back to login
        </Link>
        <h3 className="text-lg font-bold text-slate-850 dark:text-white">Reset Password</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Provide your register work email. A system-generated link will be simulated to update credentials.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-widest mb-1.5">
            Work Email Address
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
              placeholder="e.g. employee@bima.com"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 disabled:bg-slate-450 dark:disabled:bg-slate-800 transition-all shadow-lg shadow-brand-500/20"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            "Request Recovery Link"
          )}
        </button>
      </form>
    </AuthLayout>
  );
};
