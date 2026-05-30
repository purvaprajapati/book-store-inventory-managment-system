import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import {
  FiGrid,
  FiBook,
  FiFolder,
  FiDollarSign,
  FiTruck,
  FiUsers,
  FiActivity,
  FiSettings,
  FiBell,
  FiMoon,
  FiSun,
  FiMenu,
  FiChevronLeft,
  FiChevronRight,
  FiLogOut,
  FiUser
} from "react-icons/fi";

export const DashboardLayout = ({ children }) => {
  const { user, logout, theme, toggleTheme, notifications, markNotificationRead, clearAllNotifications } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const activePath = location.pathname;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/", icon: <FiGrid className="w-5 h-5" />, roles: ["Admin", "Staff"] },
    { name: "Book Catalog", path: "/books", icon: <FiBook className="w-5 h-5" />, roles: ["Admin", "Staff"] },
    { name: "Categories & Authors", path: "/categories", icon: <FiFolder className="w-5 h-5" />, roles: ["Admin", "Staff"] },
    { name: "Billing POS", path: "/billing", icon: <FiDollarSign className="w-5 h-5" />, roles: ["Admin", "Staff"] },
    { name: "Suppliers & PO", path: "/suppliers", icon: <FiTruck className="w-5 h-5" />, roles: ["Admin"] },
    { name: "Customer Directory", path: "/customers", icon: <FiUsers className="w-5 h-5" />, roles: ["Admin", "Staff"] },
    { name: "Staff Directory", path: "/employees", icon: <FiActivity className="w-5 h-5" />, roles: ["Admin"] },
    { name: "Settings & Backups", path: "/settings", icon: <FiSettings className="w-5 h-5" />, roles: ["Admin", "Staff"] }
  ];

  // Filter navigation items by role
  const filteredNavItems = navItems.filter(
    (item) => !user || item.roles.includes(user.role)
  );

  const unreadNotifications = notifications.filter((n) => !n.read);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100">
      {/* Sidebar Panel */}
      <aside
        className={`hidden md:flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ${
          sidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* Brand Logo Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800 h-16">
          {!sidebarCollapsed ? (
            <Link to="/" className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-indigo-600 shadow-md text-white font-extrabold text-lg">
                B
              </div>
              <span className="font-extrabold text-xl bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-indigo-300 tracking-tight">
                BIMA Admin
              </span>
            </Link>
          ) : (
            <div className="mx-auto flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-indigo-600 shadow-md text-white font-extrabold text-lg">
              B
            </div>
          )}

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden md:block text-slate-400 hover:text-slate-650"
          >
            {sidebarCollapsed ? <FiChevronRight className="w-5 h-5" /> : <FiChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto no-scrollbar">
          {filteredNavItems.map((item) => {
            const isActive = activePath === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
                    : "text-slate-500 hover:text-slate-850 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                {item.icon}
                {!sidebarCollapsed && <span className="text-sm tracking-wide">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Mini Profile Footer */}
        {user && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <div className={`flex items-center gap-3 ${sidebarCollapsed ? "justify-center" : ""}`}>
              <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold border border-brand-200 dark:border-brand-800/40 shadow-sm flex-shrink-0">
                <FiUser className="w-5 h-5" />
              </div>
              {!sidebarCollapsed && (
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold truncate leading-tight">{user.name}</h4>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-brand-500 dark:text-brand-400 leading-none">
                    {user.role}
                  </span>
                </div>
              )}
              {!sidebarCollapsed && (
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all"
                  title="Logout"
                >
                  <FiLogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-5 flex-shrink-0 z-30">
          {/* Mobile Sidebar menu toggle */}
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
              <FiMenu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-850 dark:text-white capitalize tracking-wide">
              {activePath === "/"
                ? "Overview Dashboard"
                : navItems.find((item) => item.path === activePath)?.name || "Bookstore Inventory"}
            </h1>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors shadow-sm border border-slate-200/40 dark:border-slate-800"
              aria-label="Toggle Theme"
            >
              {theme === "dark" ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
            </button>

            {/* Notification alert dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors shadow-sm border border-slate-200/40 dark:border-slate-800 relative"
                aria-label="View notifications"
              >
                <FiBell className="w-4 h-4" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 border border-white dark:border-slate-900 rounded-full animate-pulse" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/60 dark:border-slate-850 p-4 max-h-[400px] overflow-y-auto z-[999] animate-slide-in">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
                    <span className="text-sm font-bold text-slate-800 dark:text-white">
                      Notifications ({unreadNotifications.length})
                    </span>
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAllNotifications}
                        className="text-[10px] text-brand-600 dark:text-brand-400 hover:underline font-semibold"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-xs text-slate-400 dark:text-slate-500">
                        No new notifications.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => markNotificationRead(notif.id)}
                          className={`p-3 rounded-xl transition-all cursor-pointer border text-left ${
                            notif.read
                              ? "bg-slate-50/50 dark:bg-slate-900/40 border-transparent text-slate-500"
                              : "bg-brand-50/40 dark:bg-brand-950/20 border-brand-100 dark:border-brand-900/30"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2 mb-1">
                            <span
                              className={`text-xs font-semibold ${
                                notif.read ? "text-slate-500" : "text-slate-850 dark:text-white"
                              }`}
                            >
                              {notif.title}
                            </span>
                            <span className="text-[9px] text-slate-400 flex-shrink-0">{notif.time}</span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                            {notif.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Drawer Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 p-1 pl-2.5 pr-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800 shadow-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <div className="w-7 h-7 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold text-xs">
                  {user ? user.name.charAt(0) : "A"}
                </div>
                <span className="text-xs font-semibold hidden md:inline truncate max-w-[80px]">
                  {user ? user.name : "Guest"}
                </span>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-3 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200/60 dark:border-slate-800 p-2.5 z-[999] animate-slide-in">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                    <p className="text-xs text-slate-400">Signed in as</p>
                    <p className="text-xs font-bold truncate text-slate-800 dark:text-white">
                      {user ? user.email : "guest@bima.com"}
                    </p>
                  </div>
                  <Link
                    to="/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-650 hover:bg-slate-100 dark:text-slate-350 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <FiSettings className="w-3.5 h-3.5" />
                    My Settings
                  </Link>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors text-left"
                  >
                    <FiLogOut className="w-3.5 h-3.5" />
                    Logout Account
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
