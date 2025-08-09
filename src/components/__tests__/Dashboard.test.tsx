import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Dashboard } from '../Dashboard/Dashboard';
import * as dashboardHook from '../../hooks/useDashboard';

const mockStats = {
  totalIncome: 6200,
  totalExpenses: 500.59,
  netIncome: 5699.41,
  categoryBreakdown: [
    { category: 'Groceries', amount: 125.50, percentage: 25.1, color: '#4caf50' },
    { category: 'Transportation', amount: 45.20, percentage: 9.0, color: '#ff9800' },
  ],
  monthlyTrends: [
    { month: 'Jan 2024', income: 6200, expenses: 500.59, net: 5699.41 }
  ]
};

jest.mock('../../hooks/useDashboard');
const mockUseDashboard = dashboardHook.useDashboard as jest.MockedFunction<typeof dashboardHook.useDashboard>;

describe('Dashboard', () => {
  beforeEach(() => {
    mockUseDashboard.mockReturnValue({
      stats: mockStats,
      loading: false,
      error: null,
      refetch: jest.fn()
    });
  });

  it('renders financial overview title', () => {
    render(<Dashboard />);
    expect(screen.getByText('Financial Overview')).toBeInTheDocument();
  });

  it('displays income, expenses, and net income cards', () => {
    render(<Dashboard />);
    expect(screen.getByText('Total Income')).toBeInTheDocument();
    expect(screen.getByText('Total Expenses')).toBeInTheDocument();
    expect(screen.getByText('Net Income')).toBeInTheDocument();
  });

  it('shows loading state when loading is true', () => {
    mockUseDashboard.mockReturnValue({
      stats: null,
      loading: true,
      error: null,
      refetch: jest.fn()
    });

    render(<Dashboard />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('shows error state when there is an error', () => {
    mockUseDashboard.mockReturnValue({
      stats: null,
      loading: false,
      error: 'Failed to fetch data',
      refetch: jest.fn()
    });

    render(<Dashboard />);
    expect(screen.getByText('Failed to fetch data')).toBeInTheDocument();
  });

  it('displays category breakdown chart section', () => {
    render(<Dashboard />);
    expect(screen.getByText('Spending by Category')).toBeInTheDocument();
  });

  it('displays monthly trends chart section', () => {
    render(<Dashboard />);
    expect(screen.getByText('Monthly Trends')).toBeInTheDocument();
  });

  it('displays recent activity summary', () => {
    render(<Dashboard />);
    expect(screen.getByText('Recent Activity Summary')).toBeInTheDocument();
  });

  it('formats currency values correctly', async () => {
    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('$6,200')).toBeInTheDocument();
      expect(screen.getByText('$501')).toBeInTheDocument();
      expect(screen.getByText('$5,699')).toBeInTheDocument();
    });
  });
});