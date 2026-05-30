import React from "react";
import { useApp } from "../context/AppContext";
import { FiCheckCircle, FiInfo, FiAlertTriangle, FiX, FiAlertCircle } from "react-icons/fi";

export const ToastContainer = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 max-w-sm w-full">
      {toasts.map((toast) => {
        let bgColor = "bg-emerald-500 text-white dark:bg-emerald-600";
        let icon = <FiCheckCircle className="w-5 h-5 flex-shrink-0" />;

        if (toast.type === "info") {
          bgColor = "bg-blue-500 text-white dark:bg-blue-600";
          icon = <FiInfo className="w-5 h-5 flex-shrink-0" />;
        } else if (toast.type === "warning") {
          bgColor = "bg-amber-500 text-white dark:bg-amber-600";
          icon = <FiAlertTriangle className="w-5 h-5 flex-shrink-0" />;
        } else if (toast.type === "danger" || toast.type === "critical") {
          bgColor = "bg-rose-500 text-white dark:bg-rose-600";
          icon = <FiAlertCircle className="w-5 h-5 flex-shrink-0" />;
        }

        return (
          <div
            key={toast.id}
            className={`${bgColor} flex items-center justify-between p-4 rounded-xl shadow-2xl transition-all duration-300 animate-slide-in transform translate-y-0`}
            role="alert"
          >
            <div className="flex items-center gap-3">
              {icon}
              <p className="text-sm font-medium pr-2">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-white hover:text-slate-200 transition-colors p-1 rounded-lg hover:bg-white/10"
              aria-label="Close notification"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
