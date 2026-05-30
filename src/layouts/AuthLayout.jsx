import React from "react";
import { useApp } from "../context/AppContext";
import { FiSun, FiMoon } from "react-icons/fi";

export const AuthLayout = ({ children }) => {
  const { theme, toggleTheme } = useApp();

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-200 relative">
      {/* Floating Theme Toggle */}
      <div className="absolute top-5 right-5">
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm text-slate-500 hover:text-slate-850 dark:text-slate-400 dark:hover:text-white transition-all"
          aria-label="Toggle Theme"
        >
          {theme === "dark" ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-500 to-indigo-600 shadow-xl text-white font-extrabold text-2xl">
          B
        </div>
        <h2 className="mt-6 text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-350 bg-clip-text text-transparent">
          BIMA Systems
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Bookstore Inventory & Billing Point of Sale (POS)
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-10 border border-slate-200/50 dark:border-slate-800 rounded-3xl shadow-2xl space-y-6 animate-slide-in">
          {children}
        </div>
      </div>
    </div>
  );
};
