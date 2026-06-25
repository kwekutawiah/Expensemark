import React from 'react';
import { Expense } from '../types';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarChart as BarChartIcon, Compass, CalendarRange } from 'lucide-react';

interface AnalyticsChartsProps {
  expenses: Expense[];
  currencySymbol?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#6366f1', // Indigo
  'Housing & Rent': '#3b82f6', // Blue
  'Utilities & Bills': '#14b8a6', // Teal
  'Entertainment & Leisure': '#f59e0b', // Amber
  'Transportation': '#8b5cf6', // Purple
  'Shopping': '#ec4899', // Pink
  'Health & Fitness': '#10b981', // Emerald
  'Education': '#06b6d4', // Cyan
  'Other': '#64748b', // Slate
};

const DEFAULT_COLOR = '#94a3b8';

export default function AnalyticsCharts({ expenses, currencySymbol = '$' }: AnalyticsChartsProps) {
  // 1. Compile Category Spending totals
  const categoryTotals = expenses.reduce((acc: Record<string, number>, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {});

  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value: Math.round(value * 100) / 100,
  })).sort((a, b) => b.value - a.value);

  // 2. Compile Daily Spending over time (sorted by date)
  const dailyTotals = expenses.reduce((acc: Record<string, number>, exp) => {
    acc[exp.date] = (acc[exp.date] || 0) + exp.amount;
    return acc;
  }, {});

  const trendData = Object.entries(dailyTotals)
    .map(([date, amount]) => {
      // Format simple local date display e.g. "Jun 12"
      const parts = date.split('-');
      let dateLabel = date;
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        if (!isNaN(d.getTime())) {
          dateLabel = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        }
      }
      return {
        rawDate: date,
        dateLabel,
        amount: Math.round(amount * 100) / 100,
      };
    })
    .sort((a, b) => a.rawDate.localeCompare(b.rawDate));

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div id="analytics-charts-wrapper" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Category Distribution Box */}
      <div id="category-distribution-card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden flex flex-col justify-between">
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-slate-800 tracking-tight flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-500" />
            Category Distribution
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">Summary of major transaction category targets.</p>
        </div>

        {pieData.length === 0 ? (
          <div className="flex-1 min-h-[220px] flex items-center justify-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-450">No values registered yet.</p>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row items-center gap-6 justify-between flex-1">
            {/* Donut Chart */}
            <div className="w-[180px] h-[180px] shrink-0 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CATEGORY_COLORS[entry.name] || DEFAULT_COLOR}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [`${currencySymbol}${value.toFixed(2)}`, 'Spent']}
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '11px',
                      border: 'none',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Central display item */}
              <div className="absolute text-center flex flex-col justify-center items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Total Out</span>
                <span className="text-base font-black font-mono text-slate-800 mt-1 leading-none">
                  {currencySymbol}{Math.round(totalSpent).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Legend checklist */}
            <div className="flex-1 space-y-2.5 max-h-[200px] overflow-y-auto pr-2 w-full">
              {pieData.map((item) => {
                const color = CATEGORY_COLORS[item.name] || DEFAULT_COLOR;
                const percentage = Math.round((item.value / totalSpent) * 100);

                return (
                  <div key={item.name} className="flex items-center justify-between text-xs font-medium">
                    <div className="flex items-center gap-2 text-slate-600 truncate mr-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }}></span>
                      <span className="truncate">{item.name}</span>
                    </div>
                    <div className="font-mono text-slate-500 text-right shrink-0">
                      <strong>{currencySymbol}{item.value.toFixed(0)}</strong>{' '}
                      <span className="text-[10px] text-slate-400">({percentage}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Spending Trend Box */}
      <div id="spending-trend-card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden flex flex-col justify-between">
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-slate-800 tracking-tight flex items-center gap-2">
            <CalendarRange className="w-5 h-5 text-indigo-500" />
            Spending Velocity Over Time
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">Chronological summary of daily aggregated spending.</p>
        </div>

        {trendData.length === 0 ? (
          <div className="flex-1 min-h-[220px] flex items-center justify-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-450">No dates recorded for this month.</p>
          </div>
        ) : (
          <div className="w-full h-[200px] flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="dateLabel"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 550 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 550 }}
                />
                <Tooltip
                  formatter={(value: number) => [`${currencySymbol}${value.toFixed(2)}`, 'Expenditures']}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '11px',
                    border: 'none',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorAmount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
