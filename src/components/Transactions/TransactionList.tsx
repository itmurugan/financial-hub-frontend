import React, { useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  Typography,
  Box,
  Button,
  TextField,
  MenuItem,
  Grid,
  Fab
} from '@mui/material';
import {
  Edit,
  Delete,
  Add,
  FilterList,
  TrendingUp,
  TrendingDown
} from '@mui/icons-material';
import { Transaction, FilterOptions } from '../../types';
import { TransactionDialog } from './TransactionDialog';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
  onAdd: (transaction: Omit<Transaction, 'id'>) => void;
  loading?: boolean;
}

const TRANSACTION_TYPES = ['all', 'income', 'expense'];
const CATEGORIES = [
  'Groceries', 'Transportation', 'Entertainment', 'Bills & Utilities',
  'Shopping', 'Income', 'Dining Out', 'Healthcare', 'Home Improvement', 'Other'
];

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  onEdit,
  onDelete,
  onAdd,
  loading = false
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    dateRange: {
      startDate: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
      endDate: new Date()
    },
    categories: [],
    transactionType: 'all',
    amountRange: { min: 0, max: 10000 }
  });

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingTransaction(null);
    setDialogOpen(true);
  };

  const handleSave = (transaction: Omit<Transaction, 'id'> | Transaction) => {
    if ('id' in transaction) {
      onEdit(transaction);
    } else {
      onAdd(transaction);
    }
    setDialogOpen(false);
    setEditingTransaction(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      onDelete(id);
    }
  };

  const applyFilters = (transactions: Transaction[]): Transaction[] => {
    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      const dateInRange = transactionDate >= filters.dateRange.startDate && 
                          transactionDate <= filters.dateRange.endDate;
      
      const typeMatch = filters.transactionType === 'all' || 
                       transaction.type === filters.transactionType;
      
      const categoryMatch = filters.categories.length === 0 || 
                           filters.categories.includes(transaction.category);
      
      const amountMatch = Math.abs(transaction.amount) >= filters.amountRange.min && 
                         Math.abs(transaction.amount) <= filters.amountRange.max;

      return dateInRange && typeMatch && categoryMatch && amountMatch;
    });
  };

  const filteredTransactions = applyFilters(transactions);
  const paginatedTransactions = filteredTransactions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(Math.abs(amount));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Transactions ({filteredTransactions.length})
        </Typography>
        <Box>
          <Button
            startIcon={<FilterList />}
            onClick={() => setShowFilters(!showFilters)}
            variant="outlined"
            sx={{ mr: 1 }}
          >
            Filters
          </Button>
        </Box>
      </Box>

      {showFilters && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Filters</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                label="Transaction Type"
                value={filters.transactionType}
                onChange={(e) => setFilters({
                  ...filters,
                  transactionType: e.target.value as 'all' | 'income' | 'expense'
                })}
                fullWidth
                size="small"
              >
                {TRANSACTION_TYPES.map(type => (
                  <MenuItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                type="date"
                label="Start Date"
                value={filters.dateRange.startDate.toISOString().split('T')[0]}
                onChange={(e) => setFilters({
                  ...filters,
                  dateRange: {
                    ...filters.dateRange,
                    startDate: new Date(e.target.value)
                  }
                })}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                type="date"
                label="End Date"
                value={filters.dateRange.endDate.toISOString().split('T')[0]}
                onChange={(e) => setFilters({
                  ...filters,
                  dateRange: {
                    ...filters.dateRange,
                    endDate: new Date(e.target.value)
                  }
                })}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                label="Category"
                value={filters.categories[0] || ''}
                onChange={(e) => setFilters({
                  ...filters,
                  categories: e.target.value ? [e.target.value] : []
                })}
                fullWidth
                size="small"
              >
                <MenuItem value="">All Categories</MenuItem>
                {CATEGORIES.map(category => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </Paper>
      )}

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Source</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedTransactions.map((transaction) => (
                <TableRow key={transaction.id} hover>
                  <TableCell>{formatDate(transaction.date)}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ maxWidth: 200 }}>
                      {transaction.description}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={transaction.category}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box display="flex" alignItems="center" justifyContent="flex-end">
                      {transaction.type === 'income' ? (
                        <TrendingUp color="success" sx={{ mr: 0.5 }} />
                      ) : (
                        <TrendingDown color="error" sx={{ mr: 0.5 }} />
                      )}
                      <Typography
                        color={transaction.type === 'income' ? 'success.main' : 'error.main'}
                        fontWeight="medium"
                      >
                        {transaction.type === 'expense' ? '-' : '+'}
                        {formatCurrency(transaction.amount)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={transaction.type}
                      color={transaction.type === 'income' ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={transaction.source || 'manual'}
                      variant="outlined"
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(transaction)}
                      title="Edit transaction"
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(transaction.id)}
                      title="Delete transaction"
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        <TablePagination
          component="div"
          count={filteredTransactions.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 25, 50, 100]}
        />
      </Paper>

      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={handleAdd}
      >
        <Add />
      </Fab>

      <TransactionDialog
        open={dialogOpen}
        transaction={editingTransaction}
        onClose={() => {
          setDialogOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSave}
      />
    </Box>
  );
};