import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { FiSave, FiDownload, FiUpload, FiBriefcase, FiUser, FiInfo, FiSliders, FiSun, FiMoon } from "react-icons/fi";

export const Settings = () => {
  const {
    user,
    settings,
    updateSettings,
    theme,
    toggleTheme,
    exportDataBackup,
    restoreDataBackup,
    addToast
  } = useApp();

  // Settings Fields States
  const [storeName, setStoreName] = useState(settings.storeName);
  const [storeEmail, setStoreEmail] = useState(settings.storeEmail);
  const [storePhone, setStorePhone] = useState(settings.storePhone);
  const [address, setAddress] = useState(settings.address);
  const [currency, setCurrency] = useState(settings.currency);
  const [taxRate, setTaxRate] = useState(settings.taxRate);
  const [invoicePrefix, setInvoicePrefix] = useState(settings.invoicePrefix);
  const [invoiceNote, setInvoiceNote] = useState(settings.invoiceNote);

  // Profile States
  const [profileName, setProfileName] = useState(user ? user.name : "Admin Manager");
  const [profileEmail, setProfileEmail] = useState(user ? user.email : "admin@bima.com");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSaveStoreSettings = (e) => {
    e.preventDefault();
    updateSettings({
      ...settings,
      storeName,
      storeEmail,
      storePhone,
      address,
      currency,
      taxRate: parseFloat(taxRate) || 0,
      invoicePrefix,
      invoiceNote
    });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    addToast("Profile details updated successfully", "success");
    setPassword("");
    setNewPassword("");
  };

  // Database Backup JSON Downloader
  const handleExportBackup = () => {
    const backupStr = exportDataBackup();
    const blob = new Blob([backupStr], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("download", `bima_database_backup_${new Date().toISOString().split("T")[0]}.json`);
    a.click();
    addToast("Database snapshot downloaded", "success");
  };

  // Database Backup JSON Restorer
  const handleImportBackup = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = restoreDataBackup(event.target.result);
      if (result.success) {
        // Force refresh components by reloading fields
        const parsed = JSON.parse(event.target.result);
        if (parsed.settings) {
          setStoreName(parsed.settings.storeName);
          setStoreEmail(parsed.settings.storeEmail);
          setStorePhone(parsed.settings.storePhone);
          setAddress(parsed.settings.address);
          setCurrency(parsed.settings.currency);
          setTaxRate(parsed.settings.taxRate);
          setInvoicePrefix(parsed.settings.invoicePrefix);
          setInvoiceNote(parsed.settings.invoiceNote);
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <DashboardLayout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        
        {/* Store settings (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Store configurations card */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl space-y-5">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <FiSliders className="w-5 h-5 text-brand-500" />
              Store Configurations
            </h3>

            <form onSubmit={handleSaveStoreSettings} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Store Name</label>
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Store Email</label>
                  <input
                    type="email"
                    required
                    value={storeEmail}
                    onChange={(e) => setStoreEmail(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={storePhone}
                    onChange={(e) => setStorePhone(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Postal Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-850 pt-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Currency Symbol</label>
                  <input
                    type="text"
                    required
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Tax rate (%)</label>
                  <input
                    type="number"
                    required
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Invoice Prefix</label>
                  <input
                    type="text"
                    required
                    value={invoicePrefix}
                    onChange={(e) => setInvoicePrefix(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Invoice Footer Note</label>
                <textarea
                  rows="2"
                  value={invoiceNote}
                  onChange={(e) => setInvoiceNote(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex justify-center items-center gap-2 px-5 py-2.5 text-white bg-brand-500 hover:bg-brand-600 font-bold rounded-xl shadow-lg shadow-brand-500/15 text-xs transition-colors cursor-pointer"
                >
                  <FiSave className="w-4 h-4" />
                  Save Store Settings
                </button>
              </div>
            </form>
          </div>

          {/* Backup restore panel card */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl space-y-4">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <FiBriefcase className="w-5 h-5 text-indigo-500" />
              Database Backups &amp; Syncs
            </h3>
            <p className="text-xs text-slate-450 dark:text-slate-400 leading-normal max-w-xl">
              Maintain full offline resilience. Pack and download all books, sales history, customer files, settings, and employee sheets into a single lightweight JSON backup. Re-import the backup file at any time to instantly restore the entire database state.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
              <button
                onClick={handleExportBackup}
                className="flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 cursor-pointer shadow-sm"
              >
                <FiDownload className="w-4 h-4" />
                Export Database JSON
              </button>

              <label className="flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 cursor-pointer shadow-sm">
                <FiUpload className="w-4 h-4" />
                Restore Database JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Profile and Theme (1 col) */}
        <div className="space-y-6">
          {/* Theme card */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl space-y-4">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <FiInfo className="w-5 h-5 text-brand-500" />
              Aesthetics settings
            </h3>
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-500 dark:text-slate-400">Toggle Theme System</span>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 rounded-xl font-bold cursor-pointer"
              >
                {theme === "dark" ? (
                  <>
                    <FiSun className="w-3.5 h-3.5 text-amber-500" />
                    Light theme
                  </>
                ) : (
                  <>
                    <FiMoon className="w-3.5 h-3.5 text-indigo-500" />
                    Dark theme
                  </>
                )}
              </button>
            </div>
          </div>

          {/* User profile card */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl space-y-5">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <FiUser className="w-5 h-5 text-brand-500" />
              Staff Profile details
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block font-sans">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Work Email</label>
                <input
                  type="email"
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              <div className="space-y-1 border-t border-slate-100 dark:border-slate-850 pt-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Current Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to preserve"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full flex justify-center items-center gap-2 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md transition-all active:scale-[0.98]"
              >
                Save Profile settings
              </button>
            </form>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};
