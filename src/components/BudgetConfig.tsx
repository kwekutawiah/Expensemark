import React, { useState } from 'react';
import { CategoryBudget, CATEGORIES } from '../types';
import { Settings, Plus, Sparkles, Sliders, Check } from 'lucide-react';

interface BudgetConfigProps {
  budgets: CategoryBudget[];
  onUpdateBudget: (category: string, limit: number) => void;
  onSetDefaultBudgets: () => void;
  expensesByCategory: Record<string, number>;
  currencySymbol?: string;
}

export default function BudgetConfig({
  budgets,
  onUpdateBudget,
  onSetDefaultBudgets,
  expensesByCategory,
  currencySymbol = '$',
}: BudgetConfigProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(CATEGORIES[0]);
  const [limit, setLimit] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLimit = parseFloat(limit);
    if (!isNaN(parsedLimit) && parsedLimit >= 0) {
      onUpdateBudget(selectedCategory, parsedLimit);
      setLimit('');
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 2000);
    }
  };

  // Find limit for selected category to display
  const currentLimit = budgets.find((b) => b.category === selectedCategory)?.limit ?? 0;
  const currentSpend = expensesByCategory[selectedCategory] || 0;

  return (
    <div id="budget-config-container" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 id="budget-section-title" className="text-lg font-semibold text-slate-800 tracking-tight flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-500" />
            Budget Settings & Limits
          </h3>
          <p className="text-xs text-slate-400 mt-1">Set monthly maximums to trigger warnings when spending exceeds limits.</p>
        </div>
        
        {budgets.length === 0 && (
          <button
            id="fill-defaults-btn"
            type="button"
            onClick={onSetDefaultBudgets}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50/70 hover:bg-indigo-50 py-1.5 px-3 rounded-xl transition flex items-center gap-1 border border-indigo-100 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            Load Suggested Budgets
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Setup limit */}
        <form id="budget-setting-form" onSubmit={handleSubmit} className="space-y-4 lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-100 pb-5 lg:pb-0 lg:pr-6">
          <div>
            <label htmlFor="budget-category-select" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
              Choose Category
            </label>
            <select
              id="budget-category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-700"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="budget-limit-input" className="block text-xs font-medium text-slate-500 uppercase tracking-wider">
                Monthly Spending Limit ({currencySymbol})
              </label>
              {currentLimit > 0 && (
                <span className="text-[11px] font-medium text-slate-400">
                  Current: <span className="font-mono">{currencySymbol}{currentLimit}</span>
                </span>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium select-none">{currencySymbol}</span>
              <input
                id="budget-limit-input"
                type="number"
                min="0"
                step="1"
                placeholder={currentLimit ? currentLimit.toString() : "e.g. 500"}
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 text-sm font-mono bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-800 font-medium"
                required
              />
            </div>
          </div>

          <button
            id="budget-submit-btn"
            type="submit"
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-xs transition-all cursor-pointer ${
              isSuccess 
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                : 'bg-indigo-650 hover:bg-indigo-700 text-white shadow-sm'
            }`}
          >
            {isSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-100" />
                Limit Configured!
              </>
            ) : (
              <>
                <Settings className="w-3.5 h-3.5" />
                Define Category Limit
              </>
            )}
          </button>
        </form>

        {/* Right column: Current limits track list */}
        <div id="budget-status-list" className="lg:col-span-7 flex flex-col justify-start">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Active Budget Allowances</h4>
          
          {budgets.length === 0 ? (
            <div className="bg-slate-50/50 rounded-2xl p-6 text-center border border-dashed border-slate-200 my-auto">
              <p className="text-sm text-slate-500 font-medium">No budgets specified yet.</p>
              <p className="text-xs text-slate-400 mt-1">Set allowances major categories to prevent overspending alerts.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
              {budgets.map((budget) => {
                const spent = expensesByCategory[budget.category] || 0;
                const ratio = Math.min(1, spent / budget.limit);
                const percent = Math.round((spent / budget.limit) * 100);
                const isOver = spent > budget.limit;
                const isNear = spent > budget.limit * 0.8 && spent <= budget.limit;

                return (
                  <div key={budget.category} className="space-y-1.5 group">
                    <div className="flex flex-wrap justify-between items-center text-xs gap-1.5">
                       <span className="font-semibold text-slate-700">{budget.category}</span>
                       <span className="font-mono text-slate-500 font-medium">
                        <span className={isOver ? 'text-red-600 font-bold' : isNear ? 'text-amber-600 font-semibold' : 'text-slate-800'}>
                          {currencySymbol}{spent.toFixed(0)}
                        </span>{' '}
                        / <span className="font-semibold text-slate-600">{currencySymbol}{budget.limit}</span>
                        <span className="text-slate-400 text-[10px] ml-1">({percent}%)</span>
                      </span>
                    </div>
                    
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOver ? 'bg-red-500' : isNear ? 'bg-amber-400' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                    
                    {isOver && (
                      <p className="text-[10px] text-red-500 font-medium flex items-center gap-1">
                        ⚠️ Limit exceeded by {currencySymbol}{(spent - budget.limit).toFixed(2)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
