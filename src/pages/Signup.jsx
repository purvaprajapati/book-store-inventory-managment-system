import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { AuthLayout } from "../layouts/AuthLayout";
import { FiUser, FiMail, FiPhone, FiCheck, FiArrowLeft } from "react-icons/fi";

export const Signup = () => {
  const { signup } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!name || !email || !phone) {
      setError("Please fill out all fields.");
      setLoading(false);
      return;
    }

    if (!agreed) {
      setError("You must agree to the system terms.");
      setLoading(false);
      return;
    }

    setTimeout(() => {
      const res = signup(name, email, phone);
      if (res.success) {
        setSuccess(true);
        setLoading(false);
      } else {
        setError(res.error);
        setLoading(false);
      }
    }, 600);
  };

  if (success) {
    return (
      <AuthLayout>
        <div className="text-center py-4 space-y-4 animate-slide-in">
          <div className="mx-auto flex items-center justify-center w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 border border-emerald-100 dark:border-emerald-900/35 shadow-lg">
            <FiCheck className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Registration Sent</h3>
          <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
            Your registration was successful and added to the employee index! You may now sign in using your credentials.
          </p>
          <div className="pt-2">
            <Link
              to="/login"
              className="inline-flex justify-center items-center gap-2 py-2.5 px-6 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/20"
            >
              Go to Sign In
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
        <h3 className="text-lg font-bold text-slate-850 dark:text-white">Request Registration</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-xs font-semibold dark:bg-rose-950/20 dark:border-rose-900/30">
            {error}
          </div>
        )}

        {/* Name Input */}
        <div>
          <label htmlFor="name" className="block text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-widest mb-1.5">
            Full Name
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <FiUser className="h-4.5 w-4.5" />
            </div>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all dark:text-white"
              placeholder="John Doe"
              required
            />
          </div>
        </div>

        {/* Email Input */}
        <div>
          <label htmlFor="email" className="block text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-widest mb-1.5">
            Work Email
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
              placeholder="john@bima.com"
              required
            />
          </div>
        </div>

        {/* Phone Input */}
        <div>
          <label htmlFor="phone" className="block text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-widest mb-1.5">
            Phone Number
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <FiPhone className="h-4.5 w-4.5" />
            </div>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all dark:text-white"
              placeholder="e.g. +1 555-0199"
              required
            />
          </div>
        </div>

        {/* Terms Toggles */}
        <div className="flex items-start">
          <div className="flex items-center h-5">
            <input
              id="agree"
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-900 cursor-pointer"
            />
          </div>
          <div className="ml-3 text-xs">
            <label htmlFor="agree" className="font-semibold text-slate-500 dark:text-slate-400 cursor-pointer">
              I agree to the internal systems use policy and authorization permissions.
            </label>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 disabled:bg-slate-450 dark:disabled:bg-slate-800 transition-all shadow-lg shadow-brand-500/20"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            "Submit Request"
          )}
        </button>
      </form>
    </AuthLayout>
  );
};
