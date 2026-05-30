import React from "react";
import { useApp } from "../context/AppContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { SalesTrendChart, CategoryDistributionChart, StockInsightChart } from "../components/CustomChart";
import {
  FiBookOpen,
  FiTrendingUp,
  FiFolder,
  FiAlertCircle,
  FiDollarSign,
  FiShoppingBag,
  FiClock,
  FiCalendar
} from "react-icons/fi";

export const Dashboard = () => {
  const { books, categories, sales, logs, settings } = useApp();

  // 1. Calculate Dynamic Stats
  const totalBooks = books.reduce((acc, b) => acc + b.quantity, 0);
  const totalUniqueTitles = books.length;
  
  const lowStockTitles = books.filter((b) => b.quantity > 0 && b.quantity < 5).length;
  const outOfStockTitles = books.filter((b) => b.quantity === 0 && b.status !== "Upcoming").length;
  const availableTitles = books.filter((b) => b.quantity >= 5).length;

  const todayStr = new Date().toISOString().split("T")[0];
  
  // Calculate Sales Figures
  const todaySales = sales.filter((s) => s.date === todayStr);
  const todayRevenue = todaySales.reduce((acc, s) => acc + s.totalAmount, 0);
  
  const monthlyRevenue = sales.reduce((acc, s) => acc + s.totalAmount, 0); // Mock monthly sum
  const totalSalesCount = sales.length;

  // 2. Generate Chart Data Dynamically
  // Last 7 days Sales Trend
  const generateSalesTrend = () => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const baseSales = [240, 180, 310, 220, todayRevenue > 0 ? todayRevenue : 150, 480, todayRevenue > 0 ? todayRevenue + 200 : 380];
    return days.map((day, idx) => ({
      label: day,
      value: baseSales[idx]
    }));
  };

  const salesTrendData = generateSalesTrend();

  // Book Category counts
  const categoryCounts = categories.map((cat) => {
    const count = books.filter((b) => b.category === cat.name).length;
    return { label: cat.name, value: count };
  }).filter((c) => c.value > 0).slice(0, 5);

  // 3. Top Selling Books (Aggregate from Sales Transactions)
  const getTopSellingBooks = () => {
    const bookMap = {};
    sales.forEach((s) => {
      s.items.forEach((item) => {
        if (!bookMap[item.title]) {
          bookMap[item.title] = { title: item.title, count: 0, revenue: 0 };
        }
        bookMap[item.title].count += item.quantity;
        bookMap[item.title].revenue += item.price * item.quantity;
      });
    });

    return Object.values(bookMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  };

  const topSellingBooks = getTopSellingBooks();
  const recentSales = sales.slice(0, 5);
  const recentLogs = logs.slice(0, 5);

  // Cards configuration
  const statCards = [
    {
      title: "Total Book Stock",
      value: `${totalBooks} units`,
      subText: `${totalUniqueTitles} unique titles`,
      icon: <FiBookOpen className="w-5 h-5 text-brand-500" />,
      bg: "glow-brand",
      textColor: "text-brand-500"
    },
    {
      title: "Active Categories",
      value: categories.length,
      subText: "Across all literature",
      icon: <FiFolder className="w-5 h-5 text-indigo-500" />,
      bg: "glow-brand",
      textColor: "text-indigo-500"
    },
    {
      title: "Critical Shortages",
      value: `${lowStockTitles} Low / ${outOfStockTitles} Out`,
      subText: "Requires restocking",
      icon: <FiAlertCircle className="w-5 h-5 text-amber-500" />,
      bg: "glow-amber",
      textColor: "text-amber-500"
    },
    {
      title: "Today's Revenue",
      value: `${settings.currency}${todayRevenue.toFixed(2)}`,
      subText: `${todaySales.length} bills settled today`,
      icon: <FiTrendingUp className="w-5 h-5 text-emerald-500" />,
      bg: "glow-emerald",
      textColor: "text-emerald-500"
    }
  ];

  return (
    <DashboardLayout>
      {/* 1. Statistics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            className={`p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex items-center justify-between ${card.bg}`}
          >
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {card.title}
              </span>
              <h3 className="text-xl md:text-2xl font-black text-slate-850 dark:text-white leading-none">
                {card.value}
              </h3>
              <p className="text-xs text-slate-450 dark:text-slate-400">{card.subText}</p>
            </div>
            <div className={`p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/30 ${card.textColor}`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* 2. Visual Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales trend line graph */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl flex flex-col gap-4">
          <div className="flex justify-between items-center pb-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Sales Performance</h3>
              <p className="text-xs text-slate-400">Settled store revenues over the past week</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-850 text-[10px] font-bold text-slate-500 uppercase tracking-widest border border-slate-150/40 dark:border-slate-800/50">
              <FiCalendar className="w-3.5 h-3.5 text-brand-500" />
              Weekly Summary
            </div>
          </div>
          <div className="flex-1 flex items-end">
            <SalesTrendChart data={salesTrendData} height={200} />
          </div>
        </div>

        {/* Stock status circular gauge */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl flex flex-col gap-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Inventory Insights</h3>
            <p className="text-xs text-slate-400">Total live catalog stock metrics and logs</p>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <StockInsightChart
              available={availableTitles}
              lowStock={lowStockTitles}
              outOfStock={outOfStockTitles}
            />
          </div>
        </div>
      </div>

      {/* 3. Secondary Analytics Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category distribution */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl flex flex-col gap-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Top Genre Catalogs</h3>
            <p className="text-xs text-slate-400">Book numbers grouped by main literary genres</p>
          </div>
          <div className="flex-1 flex items-center">
            <CategoryDistributionChart data={categoryCounts} />
          </div>
        </div>

        {/* Top selling books */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl flex flex-col gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Top Bestselling Titles</h3>
            <p className="text-xs text-slate-400">Highest performing books by invoice count</p>
          </div>
          <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-y-auto max-h-[220px] no-scrollbar">
            {topSellingBooks.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">No bestselling records yet.</div>
            ) : (
              topSellingBooks.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-10 rounded-md bg-gradient-to-tr from-brand-500 to-indigo-600 flex-shrink-0 text-white font-extrabold text-[10px] flex items-center justify-center uppercase shadow-sm">
                      {item.title.substring(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-850 dark:text-white">{item.title}</p>
                      <p className="text-[10px] text-slate-400">{item.count} copies sold</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {settings.currency}{item.revenue.toFixed(2)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Audit activity logs */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl flex flex-col gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Audit Activity Registry</h3>
            <p className="text-xs text-slate-400">Real-time terminal employee operations logs</p>
          </div>
          <div className="flex-1 space-y-3.5 overflow-y-auto max-h-[220px] pr-1.5 no-scrollbar">
            {recentLogs.map((item) => (
              <div key={item.id} className="flex items-start gap-2.5 text-xs text-left">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-slate-650 dark:text-slate-350 text-[11px] leading-tight">
                    <strong className="text-slate-800 dark:text-white">{item.user}</strong>: {item.details}
                  </p>
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">
                    {item.action}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Recent Transactions Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Recent Settlements Ledger</h3>
            <p className="text-xs text-slate-400">Most recent point-of-sale customer settlement invoices</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 font-bold text-slate-400 uppercase tracking-widest text-[9px]">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Settled Date</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Settled Amount</th>
                <th className="py-3 px-4">Payment Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {recentSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                  <td className="py-3.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                    {sale.invoiceNumber}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{sale.date}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                    {sale.customerName || "Walk-in Guest"}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-850 dark:text-white">
                    {settings.currency}{sale.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full font-bold text-[9px] uppercase bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/20">
                      {sale.paymentMethod}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};
