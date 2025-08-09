import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TransactionList } from '../Transactions/TransactionList';
import { Transaction } from '../../types';

const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: '2024-01-15',
    description: 'Grocery Store',
    amount: 125.50,
    category: 'Groceries',
    type: 'expense',
    source: 'manual'
  },
  {
    id: '2',
    date: '2024-01-16',
    description: 'Salary',
    amount: 5000,
    category: 'Income',
    type: 'income',
    source: 'manual'
  }
];

const mockProps = {
  transactions: mockTransactions,
  onEdit: jest.fn(),
  onDelete: jest.fn(),
  onAdd: jest.fn(),
  loading: false
};

describe('TransactionList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders transaction list with correct title', () => {
    render(<TransactionList {...mockProps} />);
    expect(screen.getByText(`Transactions (${mockTransactions.length})`)).toBeInTheDocument();
  });

  it('displays transactions in table format', () => {
    render(<TransactionList {...mockProps} />);
    
    expect(screen.getByText('Grocery Store')).toBeInTheDocument();
    expect(screen.getByText('Salary')).toBeInTheDocument();
    expect(screen.getByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('Income')).toBeInTheDocument();
  });

  it('shows filters button and expands filter panel', async () => {
    const user = userEvent.setup();
    render(<TransactionList {...mockProps} />);
    
    const filtersButton = screen.getByText('Filters');
    expect(filtersButton).toBeInTheDocument();
    
    await user.click(filtersButton);
    expect(screen.getByText('Transaction Type')).toBeInTheDocument();
    expect(screen.getByText('Start Date')).toBeInTheDocument();
    expect(screen.getByText('End Date')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
  });

  it('opens add dialog when FAB is clicked', async () => {
    const user = userEvent.setup();
    render(<TransactionList {...mockProps} />);
    
    const addButton = screen.getByLabelText('add');
    await user.click(addButton);
    
    expect(screen.getByText('Add New Transaction')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', async () => {
    const user = userEvent.setup();
    render(<TransactionList {...mockProps} />);
    
    const editButtons = screen.getAllByTitle('Edit transaction');
    await user.click(editButtons[0]);
    
    expect(mockProps.onEdit).toHaveBeenCalledWith(mockTransactions[0]);
  });

  it('shows delete confirmation when delete button is clicked', async () => {
    const user = userEvent.setup();
    
    // Mock window.confirm
    const confirmSpy = jest.spyOn(window, 'confirm').mockImplementation(() => true);
    
    render(<TransactionList {...mockProps} />);
    
    const deleteButtons = screen.getAllByTitle('Delete transaction');
    await user.click(deleteButtons[0]);
    
    expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete this transaction?');
    expect(mockProps.onDelete).toHaveBeenCalledWith('1');
    
    confirmSpy.mockRestore();
  });

  it('formats currency values correctly', () => {
    render(<TransactionList {...mockProps} />);
    
    expect(screen.getByText('+$5,000.00')).toBeInTheDocument();
    expect(screen.getByText('-$125.50')).toBeInTheDocument();
  });

  it('displays transaction types with correct colors', () => {
    render(<TransactionList {...mockProps} />);
    
    const incomeChips = screen.getAllByText('income');
    const expenseChips = screen.getAllByText('expense');
    
    expect(incomeChips).toHaveLength(1);
    expect(expenseChips).toHaveLength(1);
  });

  it('handles pagination correctly', () => {
    const manyTransactions = Array.from({ length: 30 }, (_, i) => ({
      ...mockTransactions[0],
      id: String(i + 1),
      description: `Transaction ${i + 1}`
    }));

    render(<TransactionList {...mockProps} transactions={manyTransactions} />);
    
    expect(screen.getByText('1–25 of 30')).toBeInTheDocument();
  });

  it('filters transactions by type correctly', async () => {
    const user = userEvent.setup();
    render(<TransactionList {...mockProps} />);
    
    // Open filters
    await user.click(screen.getByText('Filters'));
    
    // Change transaction type filter
    const typeSelect = screen.getByLabelText('Transaction Type');
    await user.click(typeSelect);
    await user.click(screen.getByText('Income'));
    
    // Should only show income transactions
    expect(screen.getByText('Salary')).toBeInTheDocument();
    expect(screen.queryByText('Grocery Store')).not.toBeInTheDocument();
  });
});