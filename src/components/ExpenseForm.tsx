import React, { useState, useEffect } from 'react';
import { Expense, ExpenseType, CATEGORIES, PAYMENT_METHODS, MOBILE_MONEY_NETWORKS, MobileMoneyNetwork } from '../types';
import { Plus, Check, X, AlertCircle, Smartphone, Globe } from 'lucide-react';

interface ExpenseFormProps {
  onSave: (expense: Omit<Expense, 'id'> & { id?: string }) => void;
  editingExpense: Expense | null;
  onCancelEdit: () => void;
  currencySymbol?: string;
}

export default function ExpenseForm({ 
  onSave, 
  editingExpense, 
  onCancelEdit,
  currencySymbol = '$' 
}: ExpenseFormProps) {
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState<string>('');
  const [primaryMethod, setPrimaryMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [selectedNetworkId, setSelectedNetworkId] = useState<string>(MOBILE_MONEY_NETWORKS[0].id);
  const [networkRegion, setNetworkRegion] = useState<'Africa' | 'Europe'>('Africa');
  const [type, setType] = useState<ExpenseType>('need');
  
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (editingExpense) {
      setAmount(editingExpense.amount.toString());
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
      setDescription(editingExpense.description);
      
      const rawMethod = editingExpense.paymentMethod;
      if (rawMethod.startsWith('Mobile Money: ')) {
        setPrimaryMethod('Mobile Money');
        const networkName = rawMethod.replace('Mobile Money: ', '');
        const matched = MOBILE_MONEY_NETWORKS.find(n => n.name === networkName);
        if (matched) {
          setSelectedNetworkId(matched.id);
          setNetworkRegion(matched.region);
        } else {
          setSelectedNetworkId(MOBILE_MONEY_NETWORKS[0].id);
          setNetworkRegion('Africa');
        }
      } else if (rawMethod === 'Mobile Money') {
        setPrimaryMethod('Mobile Money');
        setSelectedNetworkId(MOBILE_MONEY_NETWORKS[0].id);
        setNetworkRegion('Africa');
      } else {
        setPrimaryMethod(rawMethod);
      }
      
      setType(editingExpense.type);
    } else {
      resetForm();
    }
  }, [editingExpense]);

  const resetForm = () => {
    setAmount('');
    setCategory(CATEGORIES[0]);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setPrimaryMethod(PAYMENT_METHODS[0]);
    setSelectedNetworkId(MOBILE_MONEY_NETWORKS[0].id);
    setNetworkRegion('Africa');
    setType('need');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a brief description or merchant.');
      return;
    }

    if (!date) {
      setError('Please select a valid date.');
      return;
    }

    const finalMethod = primaryMethod === 'Mobile Money'
      ? `Mobile Money: ${MOBILE_MONEY_NETWORKS.find(n => n.id === selectedNetworkId)?.name || 'MTN MoMo'}`
      : primaryMethod;

    onSave({
      ...(editingExpense ? { id: editingExpense.id } : {}),
      amount: parsedAmount,
      category,
      date,
      description: description.trim(),
      paymentMethod: finalMethod,
      type,
    });

    if (!editingExpense) {
      resetForm();
    }
  };

  return (
    <div id="expense-form-container" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden">
      <div className="flex items-center justify-between mb-5">
        <h3 id="form-title" className="text-lg font-semibold text-slate-800 tracking-tight flex items-center gap-2">
          {editingExpense ? (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              Edit Transaction
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
              New Expense
            </>
          )}
        </h3>
        {editingExpense && (
          <button
            id="cancel-edit-btn"
            type="button"
            onClick={onCancelEdit}
            className="text-xs text-slate-400 hover:text-slate-600 transition flex items-center gap-1 py-1 px-2.5 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100"
          >
            <X className="w-3 h-3" />
            Cancel Edit
          </button>
        )}
      </div>

      <form id="expense-submission-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div id="form-error-banner" className="bg-red-50 text-red-700 text-xs rounded-xl p-3 flex items-start gap-2 border border-red-100">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Amount input */}
        <div>
          <label htmlFor="expense-amount" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
            Amount ({currencySymbol})
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium select-none">{currencySymbol}</span>
            <input
              id="expense-amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 text-base font-mono bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-800 placeholder:text-slate-400 font-medium"
              required
            />
          </div>
        </div>

        {/* Description / Merchant */}
        <div>
          <label htmlFor="expense-description" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
            Description / Merchant
          </label>
          <input
            id="expense-description"
            type="text"
            placeholder="e.g. Whole Foods, Electric Bill..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-800 placeholder:text-slate-400"
            required
            maxLength={60}
          />
        </div>

        {/* Grid for parameters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category Dropdown */}
          <div>
            <label htmlFor="expense-category" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
              Category
            </label>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-700"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div>
            <label htmlFor="expense-date" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 text-sm font-mono bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-700"
              required
            />
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <label htmlFor="expense-payment-method" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
            Payment Method
          </label>
          <select
            id="expense-payment-method"
            value={primaryMethod}
            onChange={(e) => setPrimaryMethod(e.target.value)}
            className="w-full px-4 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl outline-none transition text-slate-700"
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>

        {/* Mobile Money networks selector (Africa & Europe) */}
        {primaryMethod === 'Mobile Money' && (
          <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-indigo-500" />
                Select Mobile Money Net / P2P Network
              </span>
              
              {/* Region Tabs */}
              <div className="flex bg-slate-200/50 p-0.5 rounded-lg gap-0.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setNetworkRegion('Africa')}
                  className={`px-3 py-1 text-[10.5px] font-bold rounded-md transition-all cursor-pointer ${
                    networkRegion === 'Africa'
                      ? 'bg-white text-slate-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-850'
                  }`}
                >
                  Africa
                </button>
                <button
                  type="button"
                  onClick={() => setNetworkRegion('Europe')}
                  className={`px-3 py-1 text-[10.5px] font-bold rounded-md transition-all cursor-pointer ${
                    networkRegion === 'Europe'
                      ? 'bg-white text-slate-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-850'
                  }`}
                >
                  Europe
                </button>
              </div>
            </div>

            {/* Network Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[190px] overflow-y-auto pr-1">
              {MOBILE_MONEY_NETWORKS.filter((n) => n.region === networkRegion).map((net) => {
                const isSelected = selectedNetworkId === net.id;
                return (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() => setSelectedNetworkId(net.id)}
                    className={`flex flex-col text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/40 border-indigo-500 text-indigo-900 ring-1 ring-indigo-500/30'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-semibold">{net.name}</span>
                      {isSelected && (
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-normal leading-tight mt-0.5">
                      {net.countries}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Financial Split Type Selector */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">
            Budget Archetype (50 / 30 / 20 Rule Allocation)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              id="type-need-btn"
              type="button"
              onClick={() => setType('need')}
              className={`py-2 px-3 text-xs font-medium rounded-xl border transition text-center flex flex-col justify-center items-center gap-1 ${
                type === 'need'
                  ? 'bg-blue-50/80 border-blue-300 text-blue-700 font-semibold'
                  : 'bg-slate-50/50 hover:bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <span>Essential Need</span>
              <span className="text-[10px] font-normal leading-none opacity-80">e.g. Housing, Bills</span>
            </button>
            <button
              id="type-want-btn"
              type="button"
              onClick={() => setType('want')}
              className={`py-2 px-3 text-xs font-medium rounded-xl border transition text-center flex flex-col justify-center items-center gap-1 ${
                type === 'want'
                  ? 'bg-amber-50/80 border-amber-300 text-amber-700 font-semibold'
                  : 'bg-slate-50/50 hover:bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <span>Discretionary Want</span>
              <span className="text-[10px] font-normal leading-none opacity-80">e.g. Dining, Fun</span>
            </button>
            <button
              id="type-saving-btn"
              type="button"
              onClick={() => setType('saving')}
              className={`py-2 px-3 text-xs font-medium rounded-xl border transition text-center flex flex-col justify-center items-center gap-1 ${
                type === 'saving'
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-700 font-semibold'
                  : 'bg-slate-50/50 hover:bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <span>Savings & Debt</span>
              <span className="text-[10px] font-normal leading-none opacity-80">e.g. Stocks, Reserve</span>
            </button>
          </div>
        </div>

        {/* Submit action */}
        <button
          id="expense-submit-btn"
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 hover:bg-indigo-650 text-white font-medium text-sm rounded-xl transition-all shadow-sm focus:ring-2 focus:ring-slate-400 focus:outline-none focus:ring-offset-2 cursor-pointer mt-2"
        >
          {editingExpense ? (
            <>
              <Check className="w-4 h-4" />
              Save Modifications
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Track Expense
            </>
          )}
        </button>
      </form>
    </div>
  );
}
