import React, { useState } from "react";

// 1. Sales Trend Line/Area SVG Chart
export const SalesTrendChart = ({ data = [], height = 200 }) => {
  const [hoverIndex, setHoverIndex] = useState(null);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 dark:text-slate-500">
        No sales data available.
      </div>
    );
  }

  // Pre-configured defaults for mock sales trends
  const values = data.map((d) => d.value);
  const maxVal = Math.max(...values, 100);
  const minVal = Math.min(...values, 0);
  const range = maxVal - minVal;

  const width = 500;
  const paddingLeft = 50;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Calculate coordinates
  const points = data.map((item, idx) => {
    const x = paddingLeft + (idx / (data.length - 1)) * chartWidth;
    // Prevent division by zero
    const relativeY = range > 0 ? (item.value - minVal) / range : 0.5;
    const y = paddingTop + chartHeight - relativeY * chartHeight;
    return { x, y, label: item.label, value: item.value };
  });

  // Generate SVG path string for Line
  const linePath = points.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  // Generate SVG path string for Area fill
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : "";

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(99, 102, 241)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="rgb(99, 102, 241)" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = paddingTop + chartHeight * ratio;
          const gridVal = maxVal - ratio * range;
          return (
            <g key={i} className="opacity-40">
              <line
                x1={paddingLeft}
                y1={y}
                x2={width - paddingRight}
                y2={y}
                stroke="currentColor"
                strokeWidth="0.5"
                strokeDasharray="4 4"
                className="text-slate-200 dark:text-slate-800"
              />
              <text
                x={paddingLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="text-[9px] fill-slate-400 font-medium font-sans"
              >
                ${gridVal.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaPath} fill="url(#areaGrad)" />

        {/* Trend Line */}
        <path d={linePath} fill="none" stroke="url(#lineGrad)" strokeWidth="2.5" strokeLinecap="round" />

        {/* Points & Interactive Hover Areas */}
        {points.map((p, idx) => {
          const isHovered = hoverIndex === idx;
          return (
            <g key={idx}>
              {/* Dot element */}
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 5.5 : 3.5}
                className="fill-indigo-500 stroke-white dark:stroke-slate-900 transition-all duration-150 cursor-pointer"
                strokeWidth="1.5"
                onMouseEnter={() => setHoverIndex(idx)}
                onMouseLeave={() => setHoverIndex(null)}
              />

              {/* Invisible touch helper */}
              <circle
                cx={p.x}
                cy={p.y}
                r={15}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoverIndex(idx)}
                onMouseLeave={() => setHoverIndex(null)}
              />

              {/* X Axis Labels */}
              <text
                x={p.x}
                y={paddingTop + chartHeight + 16}
                textAnchor="middle"
                className="text-[9px] fill-slate-400 dark:fill-slate-500 font-sans"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Floating HTML Tooltip */}
      {hoverIndex !== null && points[hoverIndex] && (
        <div
          className="absolute z-10 p-2 text-xs font-semibold rounded-lg shadow-xl pointer-events-none glass-panel text-slate-800 dark:text-white border-brand-500/20"
          style={{
            left: `${(points[hoverIndex].x / width) * 100}%`,
            top: `${(points[hoverIndex].y / height) * 100 - 45}%`,
            transform: "translateX(-50%)",
          }}
        >
          <div className="text-[10px] text-slate-400">{points[hoverIndex].label}</div>
          <div className="text-brand-500 dark:text-brand-400 font-bold">${points[hoverIndex].value.toFixed(2)}</div>
        </div>
      )}
    </div>
  );
};

// 2. Beautiful SVG Bar Chart for Category Distributions
export const CategoryDistributionChart = ({ data = [] }) => {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 dark:text-slate-500">
        No category metrics available.
      </div>
    );
  }

  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex flex-col gap-3.5 w-full">
      {data.map((item, idx) => {
        const percent = (item.value / maxVal) * 100;
        return (
          <div key={idx} className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs font-medium">
              <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{item.value} books</span>
            </div>
            {/* Visual Progress Track */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-brand-400 to-indigo-600 dark:from-brand-500 dark:to-indigo-500 h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// 3. Stock Analytics Doughnut / Radial Chart
export const StockInsightChart = ({ available = 0, lowStock = 0, outOfStock = 0 }) => {
  const total = available + lowStock + outOfStock || 1;
  const radius = 50;
  const strokeWidth = 12;
  const circum = 2 * Math.PI * radius;

  // Calculate percentages
  const availPct = (available / total) * circum;
  const lowPct = (lowStock / total) * circum;
  const outPct = (outOfStock / total) * circum;

  // Track offsets
  const outOffset = circum;
  const lowOffset = circum - outPct;
  const availOffset = circum - outPct - lowPct;

  return (
    <div className="flex items-center justify-around gap-4 w-full">
      <div className="relative flex items-center justify-center w-28 h-28">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          {/* Base Track */}
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#e2e8f0" className="dark:stroke-slate-800" strokeWidth={strokeWidth} />
          
          {/* Available (Green) */}
          {available > 0 && (
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#10b981"
              strokeWidth={strokeWidth}
              strokeDasharray={circum}
              strokeDashoffset={availOffset}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          )}
          
          {/* Low Stock (Amber) */}
          {lowStock > 0 && (
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#f59e0b"
              strokeWidth={strokeWidth}
              strokeDasharray={circum}
              strokeDashoffset={lowOffset}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          )}

          {/* Out of Stock (Red) */}
          {outOfStock > 0 && (
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#ef4444"
              strokeWidth={strokeWidth}
              strokeDasharray={circum}
              strokeDashoffset={outOffset}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          )}
        </svg>
        <div className="absolute text-center">
          <div className="text-xl font-extrabold text-slate-800 dark:text-white">{total === 1 && available + lowStock + outOfStock === 0 ? 0 : total}</div>
          <div className="text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Total</div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-slate-500">Available:</span>
          <span className="text-slate-800 dark:text-slate-200">{available}</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <div className="w-3 h-3 rounded-full bg-amber-500" />
          <span className="text-slate-500">Low Stock:</span>
          <span className="text-slate-800 dark:text-slate-200">{lowStock}</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-slate-500">Out of Stock:</span>
          <span className="text-slate-800 dark:text-slate-200">{outOfStock}</span>
        </div>
      </div>
    </div>
  );
};
