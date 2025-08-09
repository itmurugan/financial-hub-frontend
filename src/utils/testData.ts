import { Transaction, Category, DashboardStats } from '../types';

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: '2024-01-15',
    description: 'Grocery Store - Weekly Shopping',
    amount: 125.50,
    category: 'Groceries',
    type: 'expense',
    source: 'manual'
  },
  {
    id: '2',
    date: '2024-01-16',
    description: 'Salary Deposit',
    amount: 5000.00,
    category: 'Income',
    type: 'income',
    source: 'manual'
  },
  {
    id: '3',
    date: '2024-01-17',
    description: 'Netflix Subscription',
    amount: 15.99,
    category: 'Entertainment',
    type: 'expense',
    source: 'upload'
  },
  {
    id: '4',
    date: '2024-01-18',
    description: 'Gas Station',
    amount: 45.20,
    category: 'Transportation',
    type: 'expense',
    source: 'upload'
  },
  {
    id: '5',
    date: '2024-01-19',
    description: 'Restaurant - Dinner',
    amount: 67.85,
    category: 'Dining Out',
    type: 'expense',
    source: 'manual'
  },
  {
    id: '6',
    date: '2024-01-20',
    description: 'Electric Bill',
    amount: 89.30,
    category: 'Bills & Utilities',
    type: 'expense',
    source: 'upload'
  },
  {
    id: '7',
    date: '2024-01-21',
    description: 'Online Shopping',
    amount: 156.75,
    category: 'Shopping',
    type: 'expense',
    source: 'manual'
  },
  {
    id: '8',
    date: '2024-01-22',
    description: 'Freelance Project Payment',
    amount: 1200.00,
    category: 'Income',
    type: 'income',
    source: 'manual'
  }
];

export const mockCategories: Category[] = [
  { id: '1', name: 'Groceries', color: '#4caf50', type: 'expense' },
  { id: '2', name: 'Transportation', color: '#ff9800', type: 'expense' },
  { id: '3', name: 'Entertainment', color: '#e91e63', type: 'expense' },
  { id: '4', name: 'Bills & Utilities', color: '#f44336', type: 'expense' },
  { id: '5', name: 'Shopping', color: '#9c27b0', type: 'expense' },
  { id: '6', name: 'Income', color: '#4caf50', type: 'income' },
  { id: '7', name: 'Dining Out', color: '#ff5722', type: 'expense' },
  { id: '8', name: 'Healthcare', color: '#03a9f4', type: 'expense' },
  { id: '9', name: 'Home Improvement', color: '#795548', type: 'expense' },
  { id: '10', name: 'Other', color: '#607d8b', type: 'both' }
];

export const generateMockDashboardStats = (): DashboardStats => {
  const expenses = mockTransactions.filter(t => t.type === 'expense');
  const income = mockTransactions.filter(t => t.type === 'income');
  
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
  
  const categoryBreakdown = mockCategories
    .filter(c => c.type === 'expense')
    .map(category => {
      const categoryTransactions = expenses.filter(t => t.category === category.name);
      const amount = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
      const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
      
      return {
        category: category.name,
        amount,
        percentage,
        color: category.color
      };
    })
    .filter(c => c.amount > 0);

  const monthlyTrends = [
    { month: 'Nov 2023', income: 4800, expenses: 2100, net: 2700 },
    { month: 'Dec 2023', income: 5200, expenses: 2800, net: 2400 },
    { month: 'Jan 2024', income: totalIncome, expenses: totalExpenses, net: totalIncome - totalExpenses }
  ];

  return {
    totalIncome,
    totalExpenses,
    netIncome: totalIncome - totalExpenses,
    categoryBreakdown,
    monthlyTrends
  };
};