import React, { useState, useEffect } from 'react';
import { Expense, CategoryBudget, FinancialInsights, CATEGORIES, PAYMENT_METHODS, CURRENCIES, CurrencyConfig } from './types';
import ExpenseForm from './components/ExpenseForm';
import BudgetConfig from './components/BudgetConfig';
import InsightsCard from './components/InsightsCard';
import AnalyticsCharts from './components/AnalyticsCharts';
import {
  Wallet,
  Receipt,
  Sparkles,
  Sliders,
  DollarSign,
  TrendingUp,
  Search,
  Trash2,
  Edit3,
  ListFilter,
  ArrowUpDown,
  TrendingDown,
  Info,
  Layers,
  Smartphone,
} from 'lucide-react';

// Recommended default budget configurations to kickstart the system
const SUGGESTED_BUDGETS: CategoryBudget[] = [
  { category: 'Housing & Rent', limit: 1200 },
  { category: 'Food & Dining', limit: 450 },
  { category: 'Utilities & Bills', limit: 250 },
  { category: 'Entertainment & Leisure', limit: 250 },
  { category: 'Transportation', limit: 150 },
  { category: 'Shopping', limit: 200 },
  { category: 'Health & Fitness', limit: 100 },
];

// Realistic demo data set to load instantly
const DEMO_EXPENSES: Expense[] = [
  {
    id: 'demo-1',
    amount: 1150.00,
    category: 'Housing & Rent',
    date: '2026-06-01',
    description: 'Monthly Apartment Rental',
    paymentMethod: 'Bank Transfer',
    type: 'need',
  },
  {
    id: 'demo-2',
    amount: 98.40,
    category: 'Food & Dining',
    date: '2026-06-03',
    description: 'Whole Foods Grocery Run',
    paymentMethod: 'Credit Card',
    type: 'need',
  },
  {
    id: 'demo-3',
    amount: 55.00,
    category: 'Transportation',
    date: '2026-06-04',
    description: 'Shell Gasoline Fill-up',
    paymentMethod: 'Debit Card',
    type: 'need',
  },
  {
    id: 'demo-4',
    amount: 85.00,
    category: 'Entertainment & Leisure',
    date: '2026-06-07',
    description: 'Sushi Dinner & Wine Night',
    paymentMethod: 'Credit Card',
    type: 'want',
  },
  {
    id: 'demo-5',
    amount: 9.75,
    category: 'Food & Dining',
    date: '2026-06-08',
    description: 'Specialty Latte - Coffee Shop',
    paymentMethod: 'Cash',
    type: 'want',
  },
  {
    id: 'demo-6',
    amount: 142.50,
    category: 'Utilities & Bills',
    date: '2026-06-10',
    description: 'Electric & Heating Bill',
    paymentMethod: 'Bank Transfer',
    type: 'need',
  },
  {
    id: 'demo-7',
    amount: 300.00,
    category: 'Other',
    date: '2026-06-12',
    description: 'HYSA Automated Mutual Fund Sweeps',
    paymentMethod: 'Bank Transfer',
    type: 'saving',
  },
  {
    id: 'demo-8',
    amount: 22.00,
    category: 'Entertainment & Leisure',
    date: '2026-06-14',
    description: 'Movie Ticket & Concessions',
    paymentMethod: 'Credit Card',
    type: 'want',
  },
  {
    id: 'demo-9',
    amount: 60.00,
    category: 'Health & Fitness',
    date: '2026-06-15',
    description: 'Athletic Wellness Center Membership',
    paymentMethod: 'Mobile Money',
    type: 'need',
  },
  {
    id: 'demo-10',
    amount: 79.99,
    category: 'Shopping',
    date: '2026-06-15',
    description: 'Prismatic Casual Sneakers',
    paymentMethod: 'Credit Card',
    type: 'want',
  },
];

export default function App() {
  // Preferred Currency state with localStorage fallback
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState<string>(() => {
    return localStorage.getItem('user_currency_code') || 'USD';
  });

  const selectedCurrency = CURRENCIES.find((c) => c.code === selectedCurrencyCode) || CURRENCIES[0];
  const currencySymbol = selectedCurrency.symbol;

  // Expenses list state with localStorage fallback
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses_log');
    return saved ? JSON.parse(saved) : [];
  });

  // Budgets state with localStorage fallback
  const [budgets, setBudgets] = useState<CategoryBudget[]>(() => {
    const saved = localStorage.getItem('category_budgets');
    return saved ? JSON.parse(saved) : [];
  });

  // Financial Insights State
  const [insights, setInsights] = useState<FinancialInsights | null>(() => {
    const saved = localStorage.getItem('financial_insights');
    return saved ? JSON.parse(saved) : null;
  });

  const [loadingInsights, setLoadingInsights] = useState<boolean>(false);
  const [isMockInsights, setIsMockInsights] = useState<boolean>(true);
  const [isQuotaLimit, setIsQuotaLimit] = useState<boolean>(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Filters & Sort states for the list
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterType, setFilterType] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('date_desc'); // date_desc, date_asc, amount_desc, amount_asc

  // Write changes to localStorage
  useEffect(() => {
    localStorage.setItem('expenses_log', JSON.stringify(expenses));
    // When expenses change, recompute heuristic fallback so insights never desync
    if (expenses.length > 0 && !insights) {
      triggerInsightsCalculation(expenses, budgets, false);
    }
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('category_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('user_currency_code', selectedCurrencyCode);
    if (expenses.length > 0) {
      triggerInsightsCalculation(expenses, budgets, false);
    }
  }, [selectedCurrencyCode]);

  useEffect(() => {
    if (insights) {
      localStorage.setItem('financial_insights', JSON.stringify(insights));
    } else {
      localStorage.removeItem('financial_insights');
    }
  }, [insights]);

  // Handle saving transaction (create & update)
  const handleSaveExpense = (newExpense: Omit<Expense, 'id'> & { id?: string }) => {
    let updated: Expense[];
    if (newExpense.id) {
      // Editing
      updated = expenses.map((e) =>
        e.id === newExpense.id ? (newExpense as Expense) : e
      );
      setEditingExpense(null);
    } else {
      // New
      const entry: Expense = {
        ...newExpense,
        id: `exp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      };
      updated = [entry, ...expenses];
    }
    setExpenses(updated);
    // Refresh insights automatically to keep track
    triggerInsightsCalculation(updated, budgets, false);
  };

  const handleDeleteExpense = (id: string) => {
    const remaining = expenses.filter((e) => e.id !== id);
    setExpenses(remaining);
    
    if (remaining.length === 0) {
      setInsights(null);
    } else {
      triggerInsightsCalculation(remaining, budgets, false);
    }
  };

  // Setup sample data trigger
  const handleLoadDemo = () => {
    setExpenses(DEMO_EXPENSES);
    setBudgets(SUGGESTED_BUDGETS);
    triggerInsightsCalculation(DEMO_EXPENSES, SUGGESTED_BUDGETS, true);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you absolute sure you want to purge all transaction records?')) {
      setExpenses([]);
      setBudgets([]);
      setInsights(null);
      setEditingExpense(null);
      localStorage.removeItem('expenses_log');
      localStorage.removeItem('category_budgets');
      localStorage.removeItem('financial_insights');
    }
  };

  const handleUpdateBudget = (category: string, limit: number) => {
    const exists = budgets.some((b) => b.category === category);
    let updated: CategoryBudget[];
    if (exists) {
      updated = budgets.map((b) => (b.category === category ? { category, limit } : b));
    } else {
      updated = [...budgets, { category, limit }];
    }
    setBudgets(updated);
    triggerInsightsCalculation(expenses, updated, false);
  };

  const handleSetDefaultBudgets = () => {
    setBudgets(SUGGESTED_BUDGETS);
    triggerInsightsCalculation(expenses, SUGGESTED_BUDGETS, false);
  };

  // Insights generation client router (calls server or falls back)
  const triggerInsightsCalculation = async (
    currentExpenses: Expense[],
    currentBudgets: CategoryBudget[],
    forceAi: boolean = false
  ) => {
    if (currentExpenses.length === 0) {
      setInsights(null);
      return;
    }

    if (forceAi) {
      setLoadingInsights(true);
      setIsQuotaLimit(false);
    }

    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expenses: currentExpenses,
          budgets: currentBudgets,
          currentMonthYear: 'June 2026',
          currencySymbol: currencySymbol,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setInsights(data.insights);
        setIsMockInsights(!!data.isMock);
        setIsQuotaLimit(!!data.isQuotaLimit);
      } else {
        throw new Error('Server side insights calculation failed');
      }
    } catch (err) {
      console.warn('Using client-side heuristic insights compiler fallback:', err);
      // Construct mathematical heuristic calculation instantly to bypass failures or offline
      const fallback = computeClientHeuristics(currentExpenses, currentBudgets, currencySymbol);
      setInsights(fallback);
      setIsMockInsights(true);
      setIsQuotaLimit(false);
    } finally {
      setLoadingInsights(false);
    }
  };

  // Local helper for robust mathematical calculation modeling
  const computeClientHeuristics = (currentExpenses: Expense[], currentBudgets: CategoryBudget[], currencySymbol: string = '$'): FinancialInsights => {
    const total = currentExpenses.reduce((sum, e) => sum + e.amount, 0);
    const spentByType = currentExpenses.reduce((acc, e) => {
      if (e.type === 'need') acc.needs += e.amount;
      else if (e.type === 'want') acc.wants += e.amount;
      else if (e.type === 'saving') acc.savings += e.amount;
      return acc;
    }, { needs: 0, wants: 0, savings: 0 });

    const spentByCategory = currentExpenses.reduce((acc: Record<string, number>, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});

    let score = 88;
    const alerts: any[] = [];

    // Evaluate budget limit exceptions
    currentBudgets.forEach((b) => {
      const spent = spentByCategory[b.category] || 0;
      if (spent > b.limit) {
        score -= 10;
        alerts.push({
          category: b.category,
          spent,
          limit: b.limit,
          alertMessage: `High outflow alert: ${b.category} reached ${currencySymbol}${spent.toFixed(0)}, exceeding your ${currencySymbol}${b.limit} target.`,
          severity: 'high',
        });
      } else if (spent > b.limit * 0.85) {
        score -= 3;
        alerts.push({
          category: b.category,
          spent,
          limit: b.limit,
          alertMessage: `Nearing threshold: ${b.category} spending is at ${Math.round((spent/b.limit)*100)}% of limit.`,
          severity: 'medium',
        });
      }
    });

    if (total > 0) {
      const wantsPct = (spentByType.wants / total) * 100;
      const savingsPct = (spentByType.savings / total) * 100;

      if (wantsPct > 35) {
        score -= 8;
        alerts.push({
          category: 'Discretionary Outflows',
          spent: spentByType.wants,
          limit: null,
          alertMessage: `Your discretionary spend represents ${Math.round(wantsPct)}% of total capital. Balancing closer to 30% improves safety limits.`,
          severity: 'medium',
        });
      }

      if (savingsPct < 15) {
        score -= 12;
        alerts.push({
          category: 'Retirement & Contingency',
          spent: spentByType.savings,
          limit: null,
          alertMessage: `Savings velocity is low (${Math.round(savingsPct)}%). Target routing at least 20% into reserves.`,
          severity: 'high',
        });
      }
    }

    score = Math.max(15, Math.min(100, score));
    let status: 'excellent' | 'good' | 'fair' | 'concerning' = 'good';
    let statement = '';

    if (score >= 85) {
      status = 'excellent';
      statement = 'Brilliant discipline. You are directing capital with extreme accuracy, protecting investment streams and staying safely within target parameters.';
    } else if (score >= 70) {
      status = 'good';
      statement = 'Solid system controls in place. Minor lifestyle adjustments to dining out or shopping lists will help you meet or exceed retirement savings marks.';
    } else if (score >= 50) {
      status = 'fair';
      statement = 'Your financial split is moderate. Housing, transport, or impulse shopping categories are claiming a larger portion of income than historically suggested.';
    } else {
      status = 'concerning';
      statement = 'Budget limits call for immediate course corrections. Your fixed costs or discretionary categories are consuming liquidity quicker than capital inflows allow.';
    }

    if (alerts.length === 0 && currentExpenses.length > 0) {
      const sortedCats = Object.entries(spentByCategory).sort((a,b) => b[1] - a[1]);
      if (sortedCats[0]) {
        alerts.push({
          category: sortedCats[0][0],
          spent: sortedCats[0][1],
          limit: null,
          alertMessage: `${sortedCats[0][0]} accounts for ${Math.round((sortedCats[0][1]/total)*105)}% of spent capital (${currencySymbol}${sortedCats[0][1].toFixed(0)} total).`,
          severity: 'low',
        });
      }
    }

    return {
      overallScore: score,
      status,
      healthStatement: statement,
      categoryAlerts: alerts,
      actionableTips: [
        {
          title: 'Implement the 48-Hour Want Rule',
          text: 'Table any non-urgent desire or lifestyle item for 48 hours. Most impulse cravings dissipate, returning fluid cash straight back into your savings balance.',
          impact: `Save ${currencySymbol}45/mo`,
        },
        {
          title: 'Audit Passive recurring payments',
          text: 'Unsubscribe from unutilized media feeds, digital gym passes, or service packages manually to curb continuous credit card leaking.',
          impact: 'Gain +2.4% Yield',
        },
        {
          title: 'Frictions Trigger Transfer Strategy',
          text: 'Automate direct transfers into a High-Yield Savings Account on the day your paycheck is distributed to save without thinking.',
          impact: 'Secures Emergency Pot',
        }
      ],
      recommendedSplit: {
        needs: 50,
        wants: 30,
        savings: 20,
        explanation: 'Maintaining standard 50/30/20 guards helps guarantee continuous wealth building while maintaining active social enjoyment tiers.',
      },
    };
  };

  // Filter and sort the ledger list
  const filteredAndSortedExpenses = expenses
    .filter((e) => {
      const matchSearch =
        e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = filterCategory === 'All' || e.category === filterCategory;
      const matchType = filterType === 'All' || e.type === filterType;
      return matchSearch && matchCategory && matchType;
    })
    .sort((a, b) => {
      if (sortBy === 'date_desc') return b.date.localeCompare(a.date);
      if (sortBy === 'date_asc') return a.date.localeCompare(b.date);
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      return 0;
    });

  // Category Spend Totals mapping
  const expensesByCategory = expenses.reduce((acc: Record<string, number>, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  // General Aggregations
  const totalSpend = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  
  // Needs/Wants/Savings ratio calculations for metrics panel
  const needsSum = expenses.filter((e) => e.type === 'need').reduce((sum, e) => sum + e.amount, 0);
  const wantsSum = expenses.filter((e) => e.type === 'want').reduce((sum, e) => sum + e.amount, 0);
  const savingsSum = expenses.filter((e) => e.type === 'saving').reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 font-sans antialiased text-[14px]">
      {/* Upper Navigation/Banner area */}
      <header id="app-nav-header" className="bg-white border-b border-slate-100 py-4 px-6 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-sm shadow-indigo-100">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 id="app-title" className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                Expense<span className="text-indigo-600 font-extrabold pb-0.5">mark</span>
              </h1>
              <p className="text-[11px] text-slate-400 font-medium">Financial Insights & Smart Budget Console</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
            {/* Global Currency Selector Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 rounded-xl px-2.5 py-1">
              <span className="text-[10.5px] font-bold text-slate-400 select-none uppercase tracking-wider">Currency</span>
              <select
                id="global-currency-selector"
                value={selectedCurrencyCode}
                onChange={(e) => setSelectedCurrencyCode(e.target.value)}
                className="text-xs font-semibold text-slate-700 bg-transparent outline-none border-none cursor-pointer focus:ring-0 focus:outline-none py-0.5"
                title="Global Currency Preset"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-white text-slate-800 font-medium">
                    {c.symbol} {c.code}
                  </option>
                ))}
              </select>
            </div>

            {expenses.length > 0 && (
              <button
                id="purge-system-btn"
                onClick={handleClearAll}
                className="text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50/50 border border-transparent hover:border-red-100 py-1.5 px-3 rounded-lg transition-all cursor-pointer"
              >
                Reset Console
              </button>
            )}
            <span className="text-[10px] font-mono select-none font-bold text-slate-450 bg-slate-100 py-1 px-2.5 rounded-lg border border-slate-205/60">
              UTC JUNE 2026
            </span>
          </div>
        </div>
      </header>

      {/* Main Container Stage */}
      <main id="app-main-view" className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-6">
        
        {/* Metric dashboard panel card ribbon */}
        <div id="metrics-overlay-cards" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Spend Meter Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <span className="text-lg font-bold font-mono">{currencySymbol}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none block">Total Spending</span>
              <h2 id="metric-total-spent" className="text-xl font-bold font-mono text-slate-800 mt-1.5 leading-none">
                {currencySymbol}{totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h2>
            </div>
          </div>

          {/* Allocation Ratio Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none block">Savings Ratio</span>
              <div className="flex items-baseline gap-1 mt-1.5 leading-none">
                <span id="metric-savings-ratio" className="text-xl font-bold font-mono text-slate-800">
                  {totalSpend > 0 ? Math.round((savingsSum / totalSpend) * 100) : 0}%
                </span>
                <span className="text-[10px] text-slate-400 font-medium">invested</span>
              </div>
            </div>
          </div>

          {/* Lifestyle Excess metrics Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-550 rounded-xl">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none block">Discretionary ratio</span>
              <h2 id="metric-wants-ratio" className="text-xl font-bold font-mono text-slate-800 mt-1.5 leading-none">
                {totalSpend > 0 ? Math.round((wantsSum / totalSpend) * 100) : 0}%
              </h2>
            </div>
          </div>

          {/* Budget ceiling progress limit */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
              <Layers className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none block">Overspent Margin</span>
              <h2 id="metric-budget-remaining" className="text-xl font-bold font-mono text-slate-800 mt-1.5 leading-none">
                {totalBudget > 0 ? (
                  totalSpend > totalBudget ? (
                     <span className="text-red-600">+{currencySymbol}{(totalSpend - totalBudget).toFixed(0)} over</span>
                  ) : (
                     <span className="text-emerald-600">{currencySymbol}{(totalBudget - totalSpend).toFixed(0)} left</span>
                  )
                ) : (
                  <span className="text-slate-405">No targets set</span>
                )}
              </h2>
            </div>
          </div>
        </div>

        {/* Zero State Prompt: Welcome and demo load */}
        {expenses.length === 0 && (
          <div id="startup-splash-billboard" className="bg-white border border-slate-100 rounded-3xl p-10 text-center max-w-2xl mx-auto shadow-sm">
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full w-fit mx-auto mb-5 border border-indigo-100">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Financial Mastery Begins Here</h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto mt-2 leading-relaxed">
              Track your regular utilities, weekly dining out caps, and stock investments to unlock highly specialized AI financial plans.
            </p>
            
            <div className="mt-6 flex flex-col sm:flex-row justify-center items-center gap-3">
              <button
                id="splash-load-demo-btn"
                onClick={handleLoadDemo}
                className="w-full sm:w-auto py-2.5 px-6 font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs shadow-sm transition-all focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer"
              >
                Start with Demo Transaction Ledger
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Grid blocks */}
        {expenses.length > 0 && (
          <div className="space-y-6">
            
            {/* Charts Component and General Summary */}
            <AnalyticsCharts expenses={expenses} currencySymbol={currencySymbol} />

            {/* AI Insights and Budget Warnings Component */}
            <InsightsCard
              insights={insights}
              loading={loadingInsights}
              onRefresh={() => triggerInsightsCalculation(expenses, budgets, true)}
              expenses={expenses}
              isMockInsights={isMockInsights}
              isQuotaLimit={isQuotaLimit}
            />

            {/* Config & ledger ledger blocks */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column (Forms): Config budgets & Expenses */}
              <div className="lg:col-span-4 space-y-6">
                <ExpenseForm
                  onSave={handleSaveExpense}
                  editingExpense={editingExpense}
                  onCancelEdit={() => setEditingExpense(null)}
                  currencySymbol={currencySymbol}
                />

                <BudgetConfig
                  budgets={budgets}
                  onUpdateBudget={handleUpdateBudget}
                  onSetDefaultBudgets={handleSetDefaultBudgets}
                  expensesByCategory={expensesByCategory}
                  currencySymbol={currencySymbol}
                />
              </div>

              {/* Right Column (ledger listing): Ledger log & tracking details */}
              <div id="ledger-log-card" className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden">
                
                {/* Search & filters head block */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-150/50 pb-5 mb-5">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-indigo-500" />
                    <div>
                      <h3 className="text-base font-bold text-slate-800 tracking-tight">Transaction Ledger</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Auditing log for individual expenditures.</p>
                    </div>
                  </div>

                  {/* Quick stats counts info */}
                  <span className="text-[11px] bg-slate-50 border border-slate-150 text-slate-500 rounded-lg px-2.5 py-1 font-semibold">
                    Showing {filteredAndSortedExpenses.length} of {expenses.length} records
                  </span>
                </div>

                {/* Filters block elements */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 mb-5">
                  {/* Search input description */}
                  <div className="col-span-1 sm:col-span-2 lg:col-span-5 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="ledger-search-input"
                      type="text"
                      placeholder="Search description/merchant..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-700 font-medium"
                    />
                  </div>

                  {/* Category Filter dropdown */}
                  <div className="col-span-1 lg:col-span-3 relative flex items-center">
                    <ListFilter className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                    <select
                      id="ledger-category-filter"
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full pl-8 pr-2 py-2 text-[11px] font-semibold bg-slate-50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-600 appearance-none cursor-pointer"
                    >
                      <option value="All">All Categories</option>
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Needs vs Wants Budget separation type */}
                  <div className="col-span-1 lg:col-span-2 relative flex items-center">
                    <select
                      id="ledger-type-filter"
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="w-full px-2 py-2 text-[11px] font-semibold bg-slate-50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-600 cursor-pointer"
                    >
                      <option value="All">All Types</option>
                      <option value="need">Essential Needs</option>
                      <option value="want">Discretionary Wants</option>
                      <option value="saving">Savings</option>
                    </select>
                  </div>

                  {/* Sorter block */}
                  <div className="col-span-1 sm:col-span-2 lg:col-span-2 relative flex items-center">
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                    <select
                      id="ledger-sorter"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full pl-8 pr-1 py-2 text-[11px] font-semibold bg-slate-50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-600 appearance-none cursor-pointer"
                    >
                      <option value="date_desc">Newest First</option>
                      <option value="date_asc">Oldest First</option>
                      <option value="amount_desc">Amount High-Low</option>
                      <option value="amount_asc">Amount Low-High</option>
                    </select>
                  </div>
                </div>

                {/* Main listings ledger */}
                {filteredAndSortedExpenses.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 mt-2">
                    <p className="text-xs font-semibold text-slate-500">No matching search query found.</p>
                    <p className="text-[11px] text-slate-400 mt-1">Refine your text filters or try adding a new expense record.</p>
                  </div>
                ) : (
                  <div className="border border-slate-100 rounded-xl overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="bg-slate-50 text-slate-450 text-[10px] uppercase font-bold tracking-wider border-b border-slate-100">
                          <th className="py-2.5 px-4">Transaction Details</th>
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3">Category</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                          <th className="py-2.5 px-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredAndSortedExpenses.map((exp) => {
                          // Styling flags depending on classification types
                          const typeTag = 
                            exp.type === 'need'
                              ? 'bg-blue-50 text-blue-700 border-blue-100'
                              : exp.type === 'want'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-100';

                          const displayType = 
                            exp.type === 'need' ? 'Need' : exp.type === 'want' ? 'Want' : 'Saved';

                          return (
                            <tr
                              key={exp.id}
                              className={`group hover:bg-slate-50/50 transition-all ${
                                editingExpense?.id === exp.id ? 'bg-amber-50/20' : ''
                              }`}
                            >
                              <td className="py-3 px-4 max-w-[200px]">
                                <p className="font-semibold text-slate-800 truncate text-xs">{exp.description}</p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  {exp.paymentMethod.startsWith('Mobile Money') ? (
                                    <>
                                      <Smartphone className="w-3 h-3 text-indigo-500 shrink-0" />
                                      <span className="text-[10.5px] text-indigo-600 font-semibold font-mono bg-indigo-50/70 px-1 py-0.2 rounded-md">{exp.paymentMethod.replace('Mobile Money: ', '')}</span>
                                    </>
                                  ) : (
                                    <span className="text-[10px] text-slate-400 font-medium font-mono">{exp.paymentMethod}</span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-3 font-mono text-xs text-slate-505 font-medium">{exp.date}</td>
                              <td className="py-3 px-3">
                                <span className="text-[11px] font-semibold text-slate-600 block bg-slate-100/60 w-fit px-2 py-0.5 rounded-md border border-slate-201 mt-0.5">
                                  {exp.category}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${typeTag}`}>
                                  {displayType}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-right font-bold font-mono text-slate-850 text-xs">
                                {currencySymbol}{exp.amount.toFixed(2)}
                              </td>
                              <td className="py-3 px-4 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    id={`edit-exp-btn-${exp.id}`}
                                    onClick={() => setEditingExpense(exp)}
                                    title="Edit transactional record"
                                    className="p-1 px-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-200 border border-transparent hover:border-slate-300 rounded-lg transition-all"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    id={`delete-exp-btn-${exp.id}`}
                                    onClick={() => handleDeleteExpense(exp.id)}
                                    title="Purge transaction from ledger"
                                    className="p-1 px-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-lg transition-all"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
