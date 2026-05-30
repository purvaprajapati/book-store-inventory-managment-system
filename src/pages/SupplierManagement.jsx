import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiFileText, FiPlusCircle, FiCheck, FiTruck, FiDollarSign } from "react-icons/fi";

export const SupplierManagement = () => {
  const {
    suppliers,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    purchases,
    createPurchaseOrder,
    books,
    settings
  } = useApp();

  // Tab View States: 'suppliers' or 'purchases'
  const [activeTab, setActiveTab] = useState("suppliers");

  // Supplier Search & Form States
  const [supSearch, setSupSearch] = useState("");
  const [isSupModalOpen, setIsSupModalOpen] = useState(false);
  const [editingSup, setEditingSup] = useState(null);

  const [supFields, setSupFields] = useState({
    name: "",
    companyName: "",
    phone: "",
    email: "",
    address: "",
    gstNumber: ""
  });

  // Purchase Order (Procurement) Form States
  const [isPOModalOpen, setIsPOModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [poItems, setPoItems] = useState([
    { title: "", isbn: "", quantity: 1, price: 5.00 }
  ]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSupFields((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenSupModal = (sup = null) => {
    if (sup) {
      setEditingSup(sup);
      setSupFields({ ...sup });
    } else {
      setEditingSup(null);
      setSupFields({ name: "", companyName: "", phone: "", email: "", address: "", gstNumber: "" });
    }
    setIsSupModalOpen(true);
  };

  const handleSupSubmit = (e) => {
    e.preventDefault();
    if (!supFields.name) return;

    if (editingSup) {
      updateSupplier({ ...editingSup, ...supFields });
    } else {
      addSupplier(supFields);
    }
    setIsSupModalOpen(false);
  };

  // 1. Dynamic Procurement PO Items Management
  const addPOItem = () => {
    setPoItems([...poItems, { title: "", isbn: "", quantity: 1, price: 5.00 }]);
  };

  const updatePOItemField = (index, field, value) => {
    setPoItems(
      poItems.map((item, idx) => {
        if (idx !== index) return item;
        
        let nextVal = value;
        if (field === "quantity") nextVal = parseInt(value, 10) || 1;
        if (field === "price") nextVal = parseFloat(value) || 0;
        
        // Auto fill ISBN if book title is selected from dropdown
        if (field === "title") {
          const matchedBook = books.find((b) => b.title === value);
          return {
            ...item,
            title: value,
            isbn: matchedBook ? matchedBook.isbn : item.isbn,
            price: matchedBook ? matchedBook.purchasePrice : item.price
          };
        }

        return { ...item, [field]: nextVal };
      })
    );
  };

  const removePOItem = (index) => {
    if (poItems.length === 1) return;
    setPoItems(poItems.filter((_, idx) => idx !== index));
  };

  // Mathematical Sums
  const poSubtotal = poItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const poTax = poSubtotal * (settings.taxRate / 100);
  const poTotal = poSubtotal + poTax;

  const handlePOSubmit = (e) => {
    e.preventDefault();
    if (!selectedSupplier) {
      alert("Please select a valid supplier");
      return;
    }

    const payload = {
      supplierName: selectedSupplier,
      items: poItems.filter((i) => i.title.trim() !== ""),
      subtotal: poSubtotal,
      tax: poTax,
      totalAmount: poTotal,
      status: "Received"
    };

    createPurchaseOrder(payload);
    setIsPOModalOpen(false);

    // reset
    setPoItems([{ title: "", isbn: "", quantity: 1, price: 5.00 }]);
    setSelectedSupplier("");
  };

  // Search filter
  const filteredSuppliers = suppliers.filter((s) =>
    s.name.toLowerCase().includes(supSearch.toLowerCase()) ||
    s.companyName.toLowerCase().includes(supSearch.toLowerCase()) ||
    s.gstNumber.toLowerCase().includes(supSearch.toLowerCase())
  );

  return (
    <DashboardLayout>
      {/* Roster & Purchase Order Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 pb-4 justify-between items-center">
        <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl">
          <button
            onClick={() => setActiveTab("suppliers")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "suppliers"
                ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Suppliers Registry
          </button>
          <button
            onClick={() => setActiveTab("purchases")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "purchases"
                ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Procurement Orders (PO)
          </button>
        </div>

        <button
          onClick={() => {
            if (activeTab === "suppliers") handleOpenSupModal();
            else setIsPOModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 text-white bg-brand-500 hover:bg-brand-600 font-bold rounded-xl shadow-lg shadow-brand-500/15 text-xs transition-colors cursor-pointer"
        >
          <FiPlus className="w-4 h-4" />
          {activeTab === "suppliers" ? "Add Supplier" : "Create PO Order"}
        </button>
      </div>

      {/* SUPPLIERS REGISTER SUB PANEL */}
      {activeTab === "suppliers" && (
        <div className="space-y-4 animate-slide-in text-left">
          {/* Supplier Search bar */}
          <div className="relative max-w-md w-full">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
            <input
              type="text"
              value={supSearch}
              onChange={(e) => setSupSearch(e.target.value)}
              placeholder="Search by Supplier, Company Name, or GST..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
            />
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest text-[9px]">
                    <th className="py-3.5 px-5">Supplier &amp; Company</th>
                    <th className="py-3.5 px-4">Contact Info</th>
                    <th className="py-3.5 px-4">GST Number</th>
                    <th className="py-3.5 px-4">Company Address</th>
                    <th className="py-3.5 px-4 text-center">Procurements</th>
                    <th className="py-3.5 px-5 text-right">Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {filteredSuppliers.map((sup) => {
                    const poCount = purchases.filter((p) => p.supplierName === sup.name).length;
                    return (
                      <tr key={sup.id} className="hover:bg-slate-55 dark:hover:bg-slate-850/40 transition-colors">
                        <td className="py-3 px-5">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-brand-50 dark:bg-brand-950/20 text-brand-500 rounded-xl border border-brand-100/30">
                              <FiTruck className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-850 dark:text-white">{sup.name}</p>
                              <p className="text-[10px] text-slate-400 font-medium">{sup.companyName}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-700 dark:text-slate-350">{sup.phone}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{sup.email}</p>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-550">{sup.gstNumber || "-"}</td>
                        <td className="py-3 px-4 text-slate-400 max-w-[200px] truncate">{sup.address}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex px-2 py-0.5 rounded-full font-bold text-[9px] uppercase bg-indigo-50 text-indigo-600 border border-indigo-100/30 dark:bg-indigo-950/40 dark:text-indigo-400">
                            {poCount} Received PO
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenSupModal(sup)}
                              className="p-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 text-brand-650 rounded-lg transition-all"
                              title="Edit Supplier"
                            >
                              <FiEdit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteSupplier(sup.id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-650 rounded-lg transition-all"
                              title="Delete Supplier"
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

      {/* PROCUREMENT ORDERS SUB PANEL */}
      {activeTab === "purchases" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-5 space-y-4 animate-slide-in text-left">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest text-[9px]">
                  <th className="py-3 px-4">PO Invoice Number</th>
                  <th className="py-3 px-4">Procured Date</th>
                  <th className="py-3 px-4">Settled Supplier</th>
                  <th className="py-3 px-4 text-right">Procured Cost</th>
                  <th className="py-3 px-4 text-center">Items Inflow</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {purchases.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-55 dark:hover:bg-slate-850/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-brand-650 dark:text-brand-400">
                      {po.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{po.date}</td>
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {po.supplierName}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-slate-850 dark:text-white">
                      {settings.currency}
                      {po.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-650">
                      {po.items.reduce((acc, i) => acc + i.quantity, 0)} items
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[9px] uppercase bg-emerald-50 text-emerald-600 border border-emerald-100/30 dark:bg-emerald-950/40 dark:text-emerald-400">
                        <FiCheck className="w-3 h-3" />
                        {po.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUPPLIER DETAILS MODAL */}
      {isSupModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-slide-in">
            <h3 className="text-base font-black text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              {editingSup ? "Edit Supplier profile" : "Add Book Supplier"}
            </h3>

            <form onSubmit={handleSupSubmit} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Supplier Name *</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={supFields.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Apex Book Distributors"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Company / Agency Name</label>
                <input
                  type="text"
                  name="companyName"
                  value={supFields.companyName}
                  onChange={handleInputChange}
                  placeholder="e.g. Apex Logistics Ltd"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={supFields.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. 555-0199"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={supFields.email}
                    onChange={handleInputChange}
                    placeholder="e.g. orders@apex.com"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">GST Invoicing Number</label>
                  <input
                    type="text"
                    name="gstNumber"
                    value={supFields.gstNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. GSTIN992348A"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Postal Address</label>
                  <input
                    type="text"
                    name="address"
                    value={supFields.address}
                    onChange={handleInputChange}
                    placeholder="e.g. 102 Distribution Way, NJ"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs dark:text-white font-semibold"
                  />
                </div>
              </div>

              {/* Form operations */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSupModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-55 dark:hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-brand-500 hover:bg-brand-600 rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE PURCHASE ORDER MODAL */}
      {isPOModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999] overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl animate-slide-in">
            <h3 className="text-base font-black text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 text-left">
              Replenish Inventory: Create Purchase Order (PO)
            </h3>

            <form onSubmit={handlePOSubmit} className="space-y-5 text-left">
              {/* Supplier Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                  Select Supplier
                </label>
                <select
                  required
                  value={selectedSupplier}
                  onChange={(e) => setSelectedSupplier(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold"
                >
                  <option value="">Choose Supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.companyName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Items list */}
              <div className="space-y-3.5">
                <div className="flex justify-between items-center border-b border-dashed border-slate-200 dark:border-slate-800 pb-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Replenishment Titles
                  </span>
                  <button
                    type="button"
                    onClick={addPOItem}
                    className="inline-flex items-center gap-1 text-[10px] text-brand-600 dark:text-brand-400 font-bold uppercase tracking-wider hover:underline"
                  >
                    <FiPlusCircle className="w-3.5 h-3.5" /> Add Title
                  </button>
                </div>

                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                  {poItems.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end p-3 border border-slate-100 dark:border-slate-850 rounded-xl relative">
                      {/* Title Dropdown selection */}
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[9px] uppercase font-bold text-slate-400">Select Book Title</label>
                        <select
                          required
                          value={item.title}
                          onChange={(e) => updatePOItemField(idx, "title", e.target.value)}
                          className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs"
                        >
                          <option value="">Select Catalog Book</option>
                          {books.map((b) => (
                            <option key={b.id} value={b.title}>
                              {b.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity */}
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-slate-400">Quantity</label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={item.quantity}
                          onChange={(e) => updatePOItemField(idx, "quantity", e.target.value)}
                          className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs"
                        />
                      </div>

                      {/* Cost Price */}
                      <div className="space-y-1 relative">
                        <label className="text-[9px] uppercase font-bold text-slate-400">Wholesale Price</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={item.price}
                          onChange={(e) => updatePOItemField(idx, "price", e.target.value)}
                          className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs"
                        />
                        {poItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePOItem(idx)}
                            className="absolute -top-6 -right-1 text-rose-500 text-[10px] font-bold hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* pricing details and checkout summaries */}
              <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150/40 dark:border-slate-850 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1.5 text-xs text-slate-500 font-semibold">
                  <div className="flex gap-4">
                    <span>Subtotal:</span>
                    <span className="text-slate-800 dark:text-slate-200">
                      {settings.currency}
                      {poSubtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex gap-4">
                    <span>Tax ({settings.taxRate}%):</span>
                    <span className="text-slate-800 dark:text-slate-200">
                      {settings.currency}
                      {poTax.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Total PO Cost</span>
                    <h3 className="text-lg font-black text-slate-850 dark:text-white">
                      {settings.currency}
                      {poTotal.toFixed(2)}
                    </h3>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-500/15 cursor-pointer"
                  >
                    Settled &amp; Replenish Stock
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
