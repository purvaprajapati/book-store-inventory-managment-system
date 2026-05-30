import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiUser, FiActivity, FiBriefcase, FiDollarSign, FiClock } from "react-icons/fi";

export const EmployeeManagement = () => {
  const {
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    trackAttendance,
    logs,
    settings
  } = useApp();

  // Tab State: 'staff' or 'logs'
  const [activeTab, setActiveTab] = useState("staff");

  // Search & Form States
  const [search, setSearch] = useState("");
  const [logSearch, setLogSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);

  const [empFields, setEmpFields] = useState({
    name: "",
    email: "",
    role: "Staff",
    phone: "",
    salary: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEmpFields((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenModal = (emp = null) => {
    if (emp) {
      setEditingEmp(emp);
      setEmpFields({ ...emp });
    } else {
      setEditingEmp(null);
      setEmpFields({ name: "", email: "", role: "Staff", phone: "", salary: "" });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!empFields.name || !empFields.email) return;

    if (editingEmp) {
      updateEmployee({ ...editingEmp, ...empFields });
    } else {
      addEmployee(empFields);
    }
    setIsModalOpen(false);
  };

  // Search matching queries
  const filteredEmployees = employees.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase()) ||
    e.role.toLowerCase().includes(search.toLowerCase())
  );

  const filteredLogs = logs.filter((l) =>
    l.user.toLowerCase().includes(logSearch.toLowerCase()) ||
    l.action.toLowerCase().includes(logSearch.toLowerCase()) ||
    l.details.toLowerCase().includes(logSearch.toLowerCase())
  );

  return (
    <DashboardLayout>
      {/* Roster & Logs Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 pb-4 justify-between items-center">
        <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl">
          <button
            onClick={() => setActiveTab("staff")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "staff"
                ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Staff Directory Roster
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "logs"
                ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            System Activity Logs
          </button>
        </div>

        {activeTab === "staff" && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-5 py-2.5 text-white bg-brand-500 hover:bg-brand-600 font-bold rounded-xl shadow-lg shadow-brand-500/15 text-xs transition-colors cursor-pointer"
          >
            <FiPlus className="w-4 h-4" />
            Hire Employee
          </button>
        )}
      </div>

      {/* STAFF DIRECTORY VIEW */}
      {activeTab === "staff" && (
        <div className="space-y-4 animate-slide-in text-left">
          {/* Search bar */}
          <div className="relative max-w-md w-full">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff by name, email, or role..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
            />
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest text-[9px]">
                    <th className="py-3.5 px-5">Employee</th>
                    <th className="py-3.5 px-4">Role System</th>
                    <th className="py-3.5 px-4">Contact Info</th>
                    <th className="py-3.5 px-4 text-right">Base Salary</th>
                    <th className="py-3.5 px-4 text-center">Clock Attendance</th>
                    <th className="py-3.5 px-5 text-right">Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {filteredEmployees.map((emp) => {
                    const isPresent = emp.attendanceStatus === "Present";
                    return (
                      <tr key={emp.id} className="hover:bg-slate-55 dark:hover:bg-slate-850/40 transition-colors">
                        <td className="py-3 px-5">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/20 text-brand-500 rounded-xl border border-indigo-100/30">
                              <FiUser className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-850 dark:text-white">{emp.name}</p>
                              <p className="text-[10px] text-slate-400 font-medium">{emp.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-650 dark:text-slate-350">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                            emp.role === "Admin"
                              ? "bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400"
                              : "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400"
                          }`}>
                            <FiBriefcase className="w-3 h-3" />
                            {emp.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">{emp.phone}</td>
                        <td className="py-3 px-4 text-right font-black text-slate-850 dark:text-white">
                          {settings.currency}
                          {(emp.salary || 0).toLocaleString()}
                        </td>
                        
                        {/* Interactive Clock Status dropdown */}
                        <td className="py-3 px-4 text-center">
                          <select
                            value={emp.attendanceStatus || "Absent"}
                            onChange={(e) => trackAttendance(emp.id, e.target.value)}
                            className={`p-1.5 rounded-xl text-[10px] font-extrabold uppercase border text-center ${
                              isPresent
                                ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400"
                                : "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400"
                            }`}
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </td>

                        <td className="py-3 px-5 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenModal(emp)}
                              className="p-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 text-brand-650 rounded-lg transition-all"
                              title="Edit Employee details"
                            >
                              <FiEdit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteEmployee(emp.id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-650 rounded-lg transition-all"
                              title="Terminate Employee"
                            >
                              <FiTrash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SYSTEM ACTIVITY AUDIT LOGS */}
      {activeTab === "logs" && (
        <div className="space-y-4 animate-slide-in text-left">
          {/* Logs Search bar */}
          <div className="relative max-w-md w-full">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Search logs by action, employee, or details..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
            />
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest text-[9px]">
                    <th className="py-3.5 px-5">Timestamp</th>
                    <th className="py-3.5 px-4">Operator User</th>
                    <th className="py-3.5 px-4">Audit Action</th>
                    <th className="py-3.5 px-5">System Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-55 dark:hover:bg-slate-850/40 transition-colors">
                      <td className="py-3 px-5 text-slate-400 font-mono flex items-center gap-1.5">
                        <FiClock className="w-3.5 h-3.5" />
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-250">{log.user}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold text-[8px] uppercase bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
                          <FiActivity className="w-2.5 h-2.5" />
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-slate-500 dark:text-slate-450 leading-relaxed font-sans">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* EMPLOYEE REGISTER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-slide-in text-left">
            <h3 className="text-base font-black text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              {editingEmp ? "Edit Employee details" : "Hire Employee"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Full Name *</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={empFields.name}
                  onChange={handleInputChange}
                  placeholder="e.g. John Doe"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Work Email Address *</label>
                <input
                  type="email"
                  required
                  name="email"
                  value={empFields.email}
                  onChange={handleInputChange}
                  placeholder="e.g. john@bima.com"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={empFields.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. +1 555-0103"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Base Salary *</label>
                  <input
                    type="number"
                    required
                    name="salary"
                    value={empFields.salary}
                    onChange={handleInputChange}
                    placeholder="e.g. 4000"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">System Role</label>
                <select
                  name="role"
                  value={empFields.role}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold"
                >
                  <option value="Staff">Staff Cashier</option>
                  <option value="Admin">Admin Manager</option>
                </select>
              </div>

              {/* Form operations */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-55 dark:hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-brand-500 hover:bg-brand-600 rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Hire Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
