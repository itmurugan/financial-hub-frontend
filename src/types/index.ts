export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  source?: 'manual' | 'upload';
}

export interface Category {
  id: string;
  name: string;
  color: string;
  type: 'income' | 'expense' | 'both';
}

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: string;
  status: 'processing' | 'completed' | 'failed';
  extractedTransactions?: Transaction[];
}

export interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  netIncome: number;
  categoryBreakdown: CategoryData[];
  monthlyTrends: MonthlyData[];
}

export interface CategoryData {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
  net: number;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface FilterOptions {
  dateRange: DateRange;
  categories: string[];
  transactionType: 'all' | 'income' | 'expense';
  amountRange: {
    min: number;
    max: number;
  };
}