import React from 'react';
import { FinancialInsights, Expense } from '../types';
import { Sparkles, TrendingDown, Target, ShieldCheck, AlertTriangle, Lightbulb, RefreshCw, HelpCircle } from 'lucide-react';

interface InsightsCardProps {
  insights: FinancialInsights | null;
  loading: boolean;
  onRefresh: () => void;
  expenses: Expense[];
  isMockInsights: boolean;
  isQuotaLimit?: boolean;
}

export default function InsightsCard({
  insights,
  loading,
  onRefresh,
  expenses,
  isMockInsights,
  isQuotaLimit = false,
}: InsightsCardProps) {
  // Let's compute actual percentages
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const spentByType = expenses.reduce(
    (acc, e) => {
      if (e.type === 'need') acc.needs += e.amount;
      else if (e.type === 'want') acc.wants += e.amount;
      else if (e.type === 'saving') acc.savings += e.amount;
      return acc;
    },
    { needs: 0, wants: 0, savings: 0 }
  );

  const needsPct = total > 0 ? Math.round((spentByType.needs / total) * 100) : 0;
  const wantsPct = total > 0 ? Math.round((spentByType.wants / total) * 100) : 0;
  const savingsPct = total > 0 ? Math.round((spentByType.savings / total) * 100) : 0;

  // Render score indicator styling
  const getScoreColor = (status: string) => {
    switch (status) {
      case 'excellent':
        return { text: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'border-emerald-200', fill: 'bg-emerald-500' };
      case 'good':
        return { text: 'text-indigo-600', bg: 'bg-indigo-50', ring: 'border-indigo-200', fill: 'bg-indigo-500' };
      case 'fair':
        return { text: 'text-amber-600', bg: 'bg-amber-50', ring: 'border-amber-200', fill: 'bg-amber-500' };
      case 'concerning':
      default:
        return { text: 'text-red-600', bg: 'bg-red-50', ring: 'border-red-200', fill: 'bg-red-500' };
    }
  };

  const scoreTheme = insights ? getScoreColor(insights.status) : { text: 'text-slate-400', bg: 'bg-slate-50', ring: 'border-slate-100', fill: 'bg-slate-300' };

  return (
    <div id="insights-full-container" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 id="insights-title" className="text-lg font-semibold text-slate-800 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
            AI Budgeting & Financial Insights
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Real-time assessment compiled by Gemini advisory service.
          </p>
        </div>

        <button
          id="refresh-insights-btn"
          type="button"
          onClick={onRefresh}
          disabled={loading || expenses.length === 0}
          className="flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-semibold text-white bg-slate-900 shadow-sm hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Consulting Advisor...' : 'Refresh AI Plan'}
        </button>
      </div>

      {expenses.length === 0 ? (
        <div id="insights-empty-panel" className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-8 text-center">
          <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-semibold text-slate-700">Insights engine ready!</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1.5 leading-relaxed">
            Please log a few expenses and transaction amounts first so the financial advisor can run allocations, detect anomalies, and supply saving plans.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top segment: Health Score & Statement */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
            {/* Health Score Dial */}
            <div className="md:col-span-1 flex flex-col items-center justify-center p-4 bg-slate-50/50 rounded-2xl border border-slate-100 text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-2.5">Health Score</span>
              
              <div className={`w-24 h-24 rounded-full border-4 ${scoreTheme.ring} flex flex-col items-center justify-center relative ${scoreTheme.bg}`}>
                <span id="insights-score" className={`text-3xl font-black font-mono tracking-tight ${scoreTheme.text}`}>
                  {insights ? insights.overallScore : '--'}
                </span>
                <span id="insights-status" className="text-[9px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">
                  {insights ? insights.status : 'Analyzing'}
                </span>
              </div>
            </div>

            {/* Health Statement Block */}
            <div className="md:col-span-3">
              <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-1.5 pb-1">
                <ShieldCheck id="health-icon" className="w-4 h-4 text-emerald-500" />
                Advisor Report
              </h4>
              <p id="advisor-health-statement" className="text-slate-500 text-sm leading-relaxed font-normal">
                {loading ? 'Re-calculating financial metrics and adjusting targets. Just a moment...' : insights?.healthStatement}
              </p>
              
              {isMockInsights && !loading && (
                <div className="mt-3 text-[11px] text-indigo-700 font-semibold bg-indigo-50/50 rounded-xl px-3 py-1.5 border border-indigo-100 flex items-center gap-1.5 max-w-fit">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                  {isQuotaLimit ? (
                    <span className="text-slate-600">⚠️ Gemini API free limit reached. Switched to local mathematical insights.</span>
                  ) : (
                    <span>💡 Want standard AI insights? Set the GEMINI_API_KEY secret in code or Settings to use the real model!</span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Box: 50/30/20 Split Breakdown Card */}
            <div id="allocation-split-box" className="p-5 bg-slate-50/50 border border-slate-100 rounded-2xl">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-slate-500" />
                Budget Separation (50 / 30 / 20 Rule Analysis)
              </h4>

              {/* Progress bar comparison */}
              <div className="space-y-4">
                {/* Needs */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      Needs (Essential)
                    </span>
                    <span className="font-mono text-slate-500">
                      Actual: <strong className="text-slate-800">{needsPct}%</strong>{' '}
                      <span className="text-[10px]">/ Rec: {insights?.recommendedSplit.needs}%</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden flex">
                    <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${needsPct}%` }}></div>
                  </div>
                </div>

                {/* Wants */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      Wants (Discretionary)
                    </span>
                    <span className="font-mono text-slate-500">
                      Actual: <strong className="text-slate-800">{wantsPct}%</strong>{' '}
                      <span className="text-[10px]">/ Rec: {insights?.recommendedSplit.wants}%</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden flex">
                    <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: `${wantsPct}%` }}></div>
                  </div>
                </div>

                {/* Savings */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Savings / Debt Investment
                    </span>
                    <span className="font-mono text-slate-500">
                      Actual: <strong className="text-slate-800">{savingsPct}%</strong>{' '}
                      <span className="text-[10px]">/ Rec: {insights?.recommendedSplit.savings}%</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden flex">
                    <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${savingsPct}%` }}></div>
                  </div>
                </div>
              </div>

              {/* Recommended Split Explainer text */}
              <div className="mt-3.5 pt-3 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Advisor Target Adjuster</span>
                <p id="split-explanation" className="text-xs text-slate-400 leading-relaxed">
                  {insights?.recommendedSplit.explanation}
                </p>
              </div>
            </div>

            {/* Right Box: Actionable Savings Tips & Alerts */}
            <div className="space-y-4">
              {/* Category Alerts */}
              {insights?.categoryAlerts && insights.categoryAlerts.length > 0 && (
                <div id="alerts-container" className="space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-450 uppercase tracking-widest flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
                    Budget Anomalies & Signals
                  </h4>
                  <div className="space-y-2">
                    {insights.categoryAlerts.map((alert, i) => {
                      const color = 
                        alert.severity === 'high' ? 'bg-red-50 border-red-100 text-red-700' :
                        alert.severity === 'medium' ? 'bg-amber-50 border-amber-100 text-amber-700' :
                        'bg-slate-50 border-slate-100 text-slate-700';

                      return (
                        <div key={i} className={`p-2.5 rounded-xl border text-xs flex items-start gap-2.5 ${color}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0 mt-1.5"></span>
                          <span className="font-normal">{alert.alertMessage}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Actionable Tips */}
              <div id="tips-container" className="space-y-2.5">
                <h4 className="text-[10px] font-bold text-slate-450 uppercase tracking-widest flex items-center gap-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  Tactical Action Plan
                </h4>
                <div className="space-y-3">
                  {insights?.actionableTips.map((tip, i) => (
                    <div key={i} className="flex gap-3 items-start group">
                      <div className="p-1.5 bg-slate-50 border border-slate-100 rounded-lg group-hover:bg-amber-50 group-hover:border-amber-200 transition">
                        <TrendingDown className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-600 transition" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h5 className="text-xs font-semibold text-slate-700">{tip.title}</h5>
                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md uppercase">
                            {tip.impact}
                          </span>
                        </div>
                        <p className="text-slate-400 text-xs mt-0.5 leading-relaxed font-normal">
                          {tip.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
