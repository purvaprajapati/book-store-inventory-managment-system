import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiUser, FiAward, FiShoppingBag, FiMapPin, FiX } from "react-icons/fi";

export const CustomerManagement = () => {
  const {
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    sales,
    settings
  } = useApp();

  // Search & Filter States
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCust, setEditingCust] = useState(null);

  const [custFields, setCustFields] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    isMember: true,
    loyaltyPoints: 0
  });

  // Purchase History Modal Drawer
  const [selectedCustHistory, setSelectedCustHistory] = useState(null); // customer object
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCustFields((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleOpenModal = (cust = null) => {
    if (cust) {
      setEditingCust(cust);
      setCustFields({ ...cust });
    } else {
      setEditingCust(null);
      setCustFields({ name: "", phone: "", email: "", address: "", isMember: true, loyaltyPoints: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!custFields.name) return;

    if (editingCust) {
      updateCustomer({ ...editingCust, ...custFields });
    } else {
      addCustomer(custFields);
    }
    setIsModalOpen(false);
  };

  // Get matching sales history for this customer
  const getCustomerSalesHistory = (custName) => {
    return sales.filter((s) => s.customerName === custName);
  };

  const handleOpenHistory = (cust) => {
    setSelectedCustHistory(cust);
    setShowHistoryModal(true);
  };

  // Search match query
  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    (c.membershipId && c.membershipId.includes(search))
  );

  return (
    <DashboardLayout>
      {/* Search and Add bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative max-w-md w-full">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, or Membership ID..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
          />
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 text-white bg-brand-500 hover:bg-brand-600 font-bold rounded-xl shadow-lg shadow-brand-500/15 text-xs transition-colors cursor-pointer"
        >
          <FiPlus className="w-4 h-4" />
          Register Customer
        </button>
      </div>

      {/* Roster of Profiles */}
      {filteredCustomers.length === 0 ? (
        <div className="p-20 text-center bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl">
          <p className="text-xs text-slate-400 font-bold">No registered customer profiles found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCustomers.map((cust) => {
            const customerSales = getCustomerSalesHistory(cust.name);
            const totalSpent = customerSales.reduce((acc, s) => acc + s.totalAmount, 0);

            // Determine loyalty level badge
            let loyaltyTier = "Standard Client";
            let tierColor = "bg-slate-100 text-slate-650 dark:bg-slate-800 dark:text-slate-350";
            if (cust.isMember) {
              if (cust.loyaltyPoints >= 200) {
                loyaltyTier = "VIP Gold Status";
                tierColor = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20";
              } else if (cust.loyaltyPoints >= 100) {
                loyaltyTier = "VIP Silver Status";
                tierColor = "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20";
              } else {
                loyaltyTier = "Bronze Member";
                tierColor = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20";
              }
            }

            return (
              <div
                key={cust.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between gap-5 text-left"
              >
                <div className="space-y-4">
                  {/* Title and Badge */}
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-bold shadow-inner flex-shrink-0">
                        {cust.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-slate-850 dark:text-white truncate">
                          {cust.name}
                        </h4>
                        <p className="text-[9px] font-mono text-slate-400 truncate leading-none">
                          {cust.membershipId || "Guest Record"}
                        </p>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold ${tierColor}`}>
                      {loyaltyTier}
                    </span>
                  </div>

                  {/* details list */}
                  <div className="space-y-1.5 text-xs text-slate-550 dark:text-slate-450">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 w-12 font-bold uppercase">Phone</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{cust.phone || "-"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 w-12 font-bold uppercase">Email</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[170px]">{cust.email || "-"}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] text-slate-400 w-12 font-bold uppercase mt-0.5">Address</span>
                      <span className="text-slate-450 leading-tight line-clamp-1">{cust.address || "No address listed"}</span>
                    </div>
                  </div>

                  {/* Analytics parameters */}
                  <div className="grid grid-cols-2 gap-2 text-center text-xs pt-1 border-t border-slate-100 dark:border-slate-850">
                    <div className="p-2 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/50">
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider font-bold">Loyalty Points</p>
                      <p className="font-bold text-slate-850 dark:text-white inline-flex items-center gap-1">
                        <FiAward className="text-amber-500 w-3.5 h-3.5" />
                        {cust.loyaltyPoints}
                      </p>
                    </div>
                    <div className="p-2 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/50">
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider font-bold">Total Spent</p>
                      <p className="font-bold text-slate-850 dark:text-white">
                        {settings.currency}
                        {totalSpent.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Operations */}
                <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-850">
                  <button
                    onClick={() => handleOpenHistory(cust)}
                    className="inline-flex items-center gap-1 text-[10px] text-brand-600 dark:text-brand-400 font-bold uppercase tracking-wider hover:underline"
                  >
                    <FiShoppingBag className="w-3.5 h-3.5" />
                    Purchase History ({customerSales.length})
                  </button>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleOpenModal(cust)}
                      className="p-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 text-brand-650 rounded-lg transition-colors"
                      title="Edit Customer"
                    >
                      <FiEdit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteCustomer(cust.id)}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/35 text-rose-650 rounded-lg transition-colors"
                      title="Delete profile"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD/EDIT CLIENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-slide-in text-left">
            <h3 className="text-base font-black text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              {editingCust ? "Edit Customer properties" : "Register Customer"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Customer Name *</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={custFields.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Alice Johnson"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={custFields.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. 555-0121"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={custFields.email}
                    onChange={handleInputChange}
                    placeholder="e.g. alice@gmail.com"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Postal Address</label>
                <input
                  type="text"
                  name="address"
                  value={custFields.address}
                  onChange={handleInputChange}
                  placeholder="e.g. 45 Maple Ave, Seattle"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                {/* Membership Toggle */}
                <div className="flex items-center h-10">
                  <input
                    id="isMember"
                    type="checkbox"
                    name="isMember"
                    checked={custFields.isMember}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 rounded cursor-pointer"
                  />
                  <label htmlFor="isMember" className="ml-2 block text-xs font-bold text-slate-500 uppercase tracking-widest cursor-pointer select-none">
                    Loyalty Member
                  </label>
                </div>

                {custFields.isMember && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Loyalty Points</label>
                    <input
                      type="number"
                      name="loyaltyPoints"
                      value={custFields.loyaltyPoints}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold dark:text-white"
                    />
                  </div>
                )}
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
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CLIENT SALES PURCHASE HISTORY MODAL */}
      {showHistoryModal && selectedCustHistory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl animate-slide-in text-left">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
              <div>
                <h3 className="text-base font-black text-slate-850 dark:text-white">
                  Purchase History: {selectedCustHistory.name}
                </h3>
                <p className="text-[10px] text-slate-400">Ledger profiles containing past bills settled</p>
              </div>
              <button
                onClick={() => {
                  setShowHistoryModal(false);
                  setSelectedCustHistory(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {getCustomerSalesHistory(selectedCustHistory.name).length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  No billing transactions logged for this client yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {getCustomerSalesHistory(selectedCustHistory.name).map((sale) => (
                    <div key={sale.id} className="py-3.5 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-mono font-bold text-brand-650 dark:text-brand-400">
                          {sale.invoiceNumber}
                        </span>
                        <span className="text-slate-400 text-[10px]">{sale.date}</span>
                      </div>
                      
                      {/* item list */}
                      <div className="pl-3.5 border-l border-brand-100 dark:border-brand-900/40 space-y-1">
                        {sale.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-[11px] text-slate-550 dark:text-slate-450 leading-snug">
                            <span>{item.title} x{item.quantity}</span>
                            <span>{settings.currency}{(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center text-xs pt-1">
                        <span className="inline-flex px-2 py-0.5 rounded-full font-bold text-[8px] uppercase bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
                          {sale.paymentMethod}
                        </span>
                        <span className="font-bold text-slate-850 dark:text-white">
                          Net Billed: {settings.currency}{sale.totalAmount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
