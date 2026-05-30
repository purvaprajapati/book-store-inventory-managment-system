import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { FiSearch, FiShoppingCart, FiMinus, FiPlus, FiTrash2, FiPrinter, FiRotateCcw, FiPercent, FiUser, FiGrid, FiDollarSign } from "react-icons/fi";
import { BarcodeGenerator, QRCodeGenerator } from "../components/CodeGenerators";

export const BillingPOS = () => {
  const {
    books,
    customers,
    sales,
    createSale,
    refundSale,
    settings
  } = useApp();

  // Mode state: 'pos' or 'history'
  const [billingMode, setBillingMode] = useState("pos");

  // Catalog POS Search States
  const [posSearch, setPosSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");

  // POS Cart State
  const [cart, setCart] = useState([]);
  const [discountVal, setDiscountVal] = useState(0); // in percent
  const [discountType, setDiscountType] = useState("percent"); // percent or flat
  const [selectedCustomer, setSelectedCustomer] = useState(""); // customerName
  const [paymentMethod, setPaymentMethod] = useState("Cash"); // Cash, Card, UPI

  // Invoice Print Dialog
  const [settledSale, setSettledSale] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // 1. Point of Sale Catalog Filters
  const uniqueCategories = ["All", ...new Set(books.map((b) => b.category))];
  
  const posBooks = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(posSearch.toLowerCase()) ||
      b.isbn.includes(posSearch) ||
      b.author.toLowerCase().includes(posSearch.toLowerCase());
    
    const matchesCategory = selectedCat === "All" || b.category === selectedCat;
    
    return matchesSearch && matchesCategory && b.quantity > 0; // Only show available stock in POS
  });

  // 2. Cart Operations
  const addToCart = (book) => {
    const existing = cart.find((item) => item.id === book.id);
    if (existing) {
      if (existing.quantity >= book.quantity) {
        alert(`Cannot exceed available stock of ${book.quantity} units.`);
        return;
      }
      setCart(
        cart.map((item) =>
          item.id === book.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCart([...cart, { id: book.id, title: book.title, price: book.sellingPrice, quantity: 1, maxQty: book.quantity }]);
    }
  };

  const updateCartQty = (id, amount) => {
    setCart(
      cart
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + amount;
            if (nextQty > item.maxQty) {
              alert(`Only ${item.maxQty} units available in stock.`);
              return item;
            }
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  // 3. Mathematical Calculations
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  let calculatedDiscount = 0;
  if (discountType === "percent") {
    calculatedDiscount = subtotal * (parseFloat(discountVal) / 100);
  } else {
    calculatedDiscount = parseFloat(discountVal) || 0;
  }
  calculatedDiscount = Math.min(calculatedDiscount, subtotal);

  const taxableAmount = subtotal - calculatedDiscount;
  const tax = taxableAmount * (settings.taxRate / 100);
  const totalAmount = taxableAmount + tax;

  // 4. Settle sale and display printable invoice
  const handleSettleCheckout = () => {
    if (cart.length === 0) {
      alert("Point of Sale: Cart is empty.");
      return;
    }

    const salePayload = {
      customerName: selectedCustomer,
      items: cart.map((i) => ({ id: i.id, title: i.title, quantity: i.quantity, price: i.price })),
      subtotal,
      discount: calculatedDiscount,
      tax,
      totalAmount,
      paymentMethod
    };

    const finalSale = createSale(salePayload);
    setSettledSale(finalSale);
    setShowReceiptModal(true);

    // Clear cart and resets
    setCart([]);
    setDiscountVal(0);
    setSelectedCustomer("");
  };

  // Print function
  const triggerNativePrint = () => {
    window.print();
  };

  return (
    <DashboardLayout>
      {/* POS vs Ledger Selector Tab */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 pb-4 justify-between items-center">
        <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl">
          <button
            onClick={() => setBillingMode("pos")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              billingMode === "pos"
                ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Cashier Terminal (POS)
          </button>
          <button
            onClick={() => setBillingMode("history")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              billingMode === "history"
                ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Settled Invoices Ledger
          </button>
        </div>

        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider hidden sm:inline">
          Active Cashier POS Terminal
        </span>
      </div>

      {/* POS CASHIER SCREEN VIEW */}
      {billingMode === "pos" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-slide-in">
          {/* Left Column: POS Catalog List (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            {/* Search and category pills */}
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl space-y-4">
              <div className="relative">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
                <input
                  type="text"
                  value={posSearch}
                  onChange={(e) => setPosSearch(e.target.value)}
                  placeholder="Query barcode or search book catalog..."
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs font-semibold focus:ring-brand-500 dark:text-white"
                />
              </div>

              {/* Category pills */}
              <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar">
                {uniqueCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCat(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border cursor-pointer flex-shrink-0 transition-colors ${
                      selectedCat === cat
                        ? "bg-brand-500 text-white border-brand-500 shadow-md shadow-brand-500/10"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-200/40 dark:border-slate-800 text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Catalog Grid list */}
            {posBooks.length === 0 ? (
              <div className="p-20 text-center bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl">
                <p className="text-xs text-slate-400 font-bold">No available books matched in POS</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-1 no-scrollbar">
                {posBooks.map((book) => (
                  <div
                    key={book.id}
                    onClick={() => addToCart(book)}
                    className="p-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl flex gap-3 shadow-sm hover:shadow-md hover:border-brand-500/40 transition-all cursor-pointer group select-none text-left"
                  >
                    <div className={`w-12 h-16 rounded bg-gradient-to-tr ${book.customCover ? 'bg-transparent' : book.coverColor || 'from-brand-500 to-indigo-800'} overflow-hidden flex-shrink-0 text-white font-extrabold text-[10px] flex items-center justify-center uppercase shadow-sm border border-slate-200/10`}>
                      {book.customCover ? (
                        <img src={book.customCover} alt="" className="w-full h-full object-cover" />
                      ) : (
                        book.title.substring(0, 2)
                      )}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold truncate text-slate-800 dark:text-white group-hover:text-brand-500 transition-colors">
                          {book.title}
                        </h4>
                        <p className="text-[10px] text-slate-400 truncate">{book.author}</p>
                      </div>
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-xs font-bold text-slate-850 dark:text-white">
                          {settings.currency}
                          {book.sellingPrice.toFixed(2)}
                        </span>
                        <span className="text-[9px] font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/20 px-2 py-0.5 rounded-lg border border-brand-100/30">
                          {book.quantity} Left
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: POS Cart settle panel (1 col) */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl flex flex-col justify-between gap-5 text-left">
            {/* Cart Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-850">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-white">
                <FiShoppingCart className="w-4 h-4 text-brand-500 animate-pulse" />
                Active Sales Cart ({cart.length} items)
              </span>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  className="text-[10px] text-rose-500 font-bold hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Cart items list */}
            <div className="flex-1 space-y-3.5 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs flex flex-col items-center gap-2.5">
                  <FiShoppingCart className="w-8 h-8 text-slate-200 dark:text-slate-800" />
                  Cart is currently empty.<br />Click catalog items to billing.
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-xs">
                    <div className="min-w-0 max-w-[130px]">
                      <p className="font-bold truncate text-slate-800 dark:text-white">{item.title}</p>
                      <p className="text-[10px] text-slate-400">
                        {settings.currency}
                        {item.price.toFixed(2)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200/20">
                        <button
                          onClick={() => updateCartQty(item.id, -1)}
                          className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded-md transition-colors"
                        >
                          <FiMinus className="w-3 h-3 text-slate-500" />
                        </button>
                        <span className="px-2 font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQty(item.id, 1)}
                          className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded-md transition-colors"
                        >
                          <FiPlus className="w-3 h-3 text-slate-500" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 rounded-lg transition-colors"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Calculations and member tags */}
            <div className="space-y-3.5 border-t border-slate-100 dark:border-slate-850 pt-4 text-xs font-semibold">
              {/* Member drop list selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <FiUser className="w-3.5 h-3.5 text-brand-500" />
                  Customer Member
                </label>
                <select
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs"
                >
                  <option value="">Walk-in Guest</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} {c.isMember ? "(Loyalty Member)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Discount inputs */}
              <div className="flex gap-2">
                <div className="flex-1 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <FiPercent className="w-3.5 h-3.5 text-indigo-500" />
                    Discount Amount
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={discountVal || ""}
                    onChange={(e) => setDiscountVal(parseFloat(e.target.value) || 0)}
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs"
                  />
                </div>
                <div className="w-20 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value)}
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs"
                  >
                    <option value="percent">%</option>
                    <option value="flat">{settings.currency}</option>
                  </select>
                </div>
              </div>

              {/* Payment methods */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Method Method
                </span>
                <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                  {["Cash", "Card", "UPI"].map((method) => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`py-1.5 rounded-lg text-xs font-bold text-center transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? "bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white"
                          : "text-slate-500"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Calculated Receipt breakdown */}
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-850 pt-3">
                <div className="flex justify-between items-center text-slate-500">
                  <span>Cart Subtotal</span>
                  <span>
                    {settings.currency}
                    {subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-500">
                  <span>Discount Off</span>
                  <span>
                    -{settings.currency}
                    {calculatedDiscount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-500">
                  <span>Tax ({settings.taxRate}%)</span>
                  <span>
                    {settings.currency}
                    {tax.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm font-black border-t border-dashed border-slate-200 dark:border-slate-800 pt-2 text-slate-850 dark:text-white">
                  <span>Settled Net Total</span>
                  <span>
                    {settings.currency}
                    {totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Settle Collect */}
            <button
              onClick={handleSettleCheckout}
              disabled={cart.length === 0}
              className="w-full flex justify-center items-center gap-2 py-3 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:opacity-40 disabled:hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/15 cursor-pointer transition-all active:scale-[0.98]"
            >
              <FiDollarSign className="w-4 h-4" />
              Collect &amp; Print Settled Invoice
            </button>
          </div>
        </div>
      )}

      {/* INVOICES SETTLEMENT HISTORY VIEW */}
      {billingMode === "history" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-5 space-y-4 animate-slide-in text-left">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 font-bold text-slate-400 uppercase tracking-widest text-[9px]">
                  <th className="py-3 px-4">Invoice Number</th>
                  <th className="py-3 px-4">Settled Date</th>
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4 text-right">Settled Net</th>
                  <th className="py-3 px-4 text-center">Items Billed</th>
                  <th className="py-3 px-4 text-center">Settled Type</th>
                  <th className="py-3 px-5 text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-55 dark:hover:bg-slate-850/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-brand-650 dark:text-brand-400">
                      {sale.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{sale.date}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      {sale.customerName || "Walk-in Guest"}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-850 dark:text-white">
                      {settings.currency}
                      {sale.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-650">
                      {sale.items.reduce((acc, i) => acc + i.quantity, 0)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSettledSale(sale);
                            setShowReceiptModal(true);
                          }}
                          className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-550 rounded-lg transition-all"
                          title="Print Receipt"
                        >
                          <FiPrinter className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => refundSale(sale.id)}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-650 rounded-lg transition-all"
                          title="Refund &amp; Return stock"
                        >
                          <FiRotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* POS RECEIPT PRINT MODAL */}
      {showReceiptModal && settledSale && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 space-y-6 shadow-2xl animate-slide-in relative">
            
            {/* Header toolbar */}
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800 print:hidden">
              <span className="text-xs font-bold text-slate-400">POS invoice Receipt</span>
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  setSettledSale(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg cursor-pointer"
              >
                Close Receipt
              </button>
            </div>

            {/* Print Area layout */}
            <div id="print-area" className="p-4 bg-white text-slate-900 space-y-5 text-center text-xs font-mono select-none">
              {/* Store header details */}
              <div className="space-y-1">
                <div className="flex justify-center items-center gap-1.5">
                  <div className="w-6 h-6 rounded bg-indigo-650 text-white font-extrabold text-sm flex items-center justify-center">
                    B
                  </div>
                  <h3 className="text-sm font-extrabold uppercase tracking-tight">{settings.storeName}</h3>
                </div>
                <p className="text-[10px] text-slate-500 leading-tight">{settings.address}</p>
                <p className="text-[9px] text-slate-500">Phone: {settings.storePhone}</p>
              </div>

              {/* Invoice indices details */}
              <div className="text-left space-y-1 text-[10px] border-y border-dashed border-slate-200 py-3">
                <div className="flex justify-between">
                  <span className="text-slate-450">Invoice No:</span>
                  <span className="font-bold">{settledSale.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450">Date Settled:</span>
                  <span>{settledSale.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450">Customer Name:</span>
                  <span className="font-bold">{settledSale.customerName || "Walk-in Guest"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450">Settled Type:</span>
                  <span className="uppercase font-bold">{settledSale.paymentMethod}</span>
                </div>
              </div>

              {/* Items billed */}
              <div className="space-y-2.5 text-left text-[10px]">
                <div className="flex justify-between font-bold border-b border-dashed border-slate-200 pb-1 text-[9px] uppercase tracking-wider text-slate-400">
                  <span>Billed Book Titles</span>
                  <div className="flex gap-4">
                    <span>Qty</span>
                    <span>Total</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {settledSale.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="truncate pr-4 font-bold">{item.title}</span>
                      <div className="flex gap-6 flex-shrink-0">
                        <span>{item.quantity}</span>
                        <span>
                          {settings.currency}
                          {(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing ledger */}
              <div className="border-t border-dashed border-slate-200 pt-3 space-y-1.5 text-left text-[10px]">
                <div className="flex justify-between">
                  <span className="text-slate-450">Cart Subtotal:</span>
                  <span>
                    {settings.currency}
                    {settledSale.subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450">Discount Applied:</span>
                  <span>
                    -{settings.currency}
                    {settledSale.discount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450">Store Tax ({settings.taxRate}%):</span>
                  <span>
                    {settings.currency}
                    {settledSale.tax.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-black border-t border-slate-200 pt-2">
                  <span>Net Settled Amount:</span>
                  <span>
                    {settings.currency}
                    {settledSale.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Mini barcode generator */}
              <div className="pt-3 flex flex-col items-center gap-1 border-t border-slate-200/50">
                <BarcodeGenerator value={settledSale.invoiceNumber.replace(/-/g, "")} height={30} width={130} />
                <span className="text-[8px] text-slate-400">BIMA Barcoded Invoice Verification</span>
              </div>

              {/* Bottom footer receipt note */}
              <p className="text-[8px] text-slate-400 leading-normal pt-2">{settings.invoiceNote}</p>
            </div>

            {/* Print drawer operations */}
            <div className="grid grid-cols-2 gap-3 print:hidden pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={triggerNativePrint}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-55 dark:hover:bg-slate-850 font-bold text-xs text-slate-650 dark:text-slate-350 cursor-pointer"
              >
                <FiPrinter className="w-4 h-4" />
                Print Receipt
              </button>
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  setSettledSale(null);
                }}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs cursor-pointer shadow-md shadow-brand-500/10"
              >
                Done Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
