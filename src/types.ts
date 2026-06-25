export type ExpenseType = 'need' | 'want' | 'saving';

export interface Expense {
  id: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  description: string;
  paymentMethod: string;
  type: ExpenseType;
}

export interface CategoryBudget {
  category: string;
  limit: number;
}

export interface CategoryAlert {
  category: string;
  spent: number;
  limit: number | null;
  alertMessage: string;
  severity: 'low' | 'medium' | 'high';
}

export interface ActionableTip {
  title: string;
  text: string;
  impact: string;
}

export interface BudgetSplitRecommendation {
  needs: number; // percentage, e.g. 50
  wants: number; // percentage, e.g. 30
  savings: number; // percentage, e.g. 20
  explanation: string;
}

export interface FinancialInsights {
  overallScore: number; // 0 - 100
  status: 'excellent' | 'good' | 'fair' | 'concerning';
  healthStatement: string;
  categoryAlerts: CategoryAlert[];
  actionableTips: ActionableTip[];
  recommendedSplit: BudgetSplitRecommendation;
}

export const CATEGORIES = [
  'Food & Dining',
  'Housing & Rent',
  'Utilities & Bills',
  'Entertainment & Leisure',
  'Transportation',
  'Shopping',
  'Health & Fitness',
  'Education',
  'Other',
];

export const PAYMENT_METHODS = [
  'Credit Card',
  'Debit Card',
  'Cash',
  'Bank Transfer',
  'Mobile Money',
];

export interface MobileMoneyNetwork {
  id: string;
  name: string;
  region: 'Africa' | 'Europe';
  countries: string;
}

export const MOBILE_MONEY_NETWORKS: MobileMoneyNetwork[] = [
  // Africa
  { id: 'mtn-momo', name: 'MTN MoMo', region: 'Africa', countries: 'Ghana, Nigeria, Uganda, Ivory Coast, etc.' },
  { id: 'm-pesa', name: 'M-Pesa', region: 'Africa', countries: 'Kenya, Tanzania, Mozambique, Lesotho' },
  { id: 'orange-money', name: 'Orange Money', region: 'Africa', countries: 'Senegal, Mali, Cameroon, Ivory Coast, Guinea' },
  { id: 'airtel-money', name: 'Airtel Money', region: 'Africa', countries: 'Zambia, Malawi, Kenya, Uganda, Niger' },
  { id: 'wave', name: 'Wave', region: 'Africa', countries: 'Senegal, Côte d\'Ivoire, Mali, Gambia' },
  { id: 'telebirr', name: 'Telebirr', region: 'Africa', countries: 'Ethiopia' },
  { id: 'vodafone-cash', name: 'Vodafone Cash', region: 'Africa', countries: 'Ghana, Egypt' },
  
  // Europe
  { id: 'bizum', name: 'Bizum', region: 'Europe', countries: 'Spain, Andorra' },
  { id: 'swish', name: 'Swish', region: 'Europe', countries: 'Sweden' },
  { id: 'vipps', name: 'Vipps Mobile', region: 'Europe', countries: 'Norway' },
  { id: 'mobilepay', name: 'MobilePay', region: 'Europe', countries: 'Denmark, Finland' },
  { id: 'twint', name: 'TWINT', region: 'Europe', countries: 'Switzerland' },
  { id: 'satispay', name: 'Satispay', region: 'Europe', countries: 'Italy, Germany, France, Luxembourg' },
  { id: 'mb-way', name: 'MB Way', region: 'Europe', countries: 'Portugal' },
  { id: 'blik', name: 'BLIK', region: 'Europe', countries: 'Poland' },
  { id: 'revolut', name: 'Revolut Pay', region: 'Europe', countries: 'Pan-European' },
];

export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: CurrencyConfig[] = [
  // Global & European
  { code: 'USD', symbol: '$', name: 'US Dollar ($)' },
  { code: 'EUR', symbol: '€', name: 'Euro (€)' },
  { code: 'GBP', symbol: '£', name: 'British Pound (£)' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc (CHF)' },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona (kr)' },
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone (kr)' },
  // African
  { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi (GH₵)' },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira (₦)' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand (R)' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling (KSh)' },
  { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound (E£)' },
  // Other major currencies
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen (¥)' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar (CA$)' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar (A$)' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (₹)' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan (¥)' },
];

