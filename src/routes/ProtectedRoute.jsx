import React from "react";
import { Navigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { FiAlertTriangle } from "react-icons/fi";
import { DashboardLayout } from "../layouts/DashboardLayout";

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user } = useApp();

  if (!user) {
    // Redirect to login if session missing
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Render custom "Access Denied" view within layout
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center animate-slide-in">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 flex items-center justify-center border border-rose-100 dark:border-rose-900/30 shadow-lg mb-6">
            <FiAlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight mb-2">
            Access Restricted
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
            Your account role (<strong className="text-brand-500 font-bold uppercase">{user.role}</strong>) does not possess permission rights to access this administrative panel.
          </p>
          <Navigate to="/" replace />
        </div>
      </DashboardLayout>
    );
  }

  return children;
};
