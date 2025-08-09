import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Card,
  CardContent,
  Tabs,
  Tab
} from '@mui/material';
// import {
//   DatePicker
// } from '@mui/x-date-pickers/DatePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useTransactions } from '../../hooks/useTransactions';
import { Transaction, CategoryData, MonthlyData } from '../../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const CHART_COLORS = [
  '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00',
  '#0088fe', '#00c49f', '#ffbb28', '#ff8042', '#8dd1e1'
];

export const Reports: React.FC = () => {
  const { transactions } = useTransactions();
  const [tabValue, setTabValue] = useState(0);
  const [reportPeriod, setReportPeriod] = useState('month');
  const [startDate, setStartDate] = useState<Date | null>(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filterTransactions = () => {
    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      const dateInRange = (!startDate || transactionDate >= startDate) && 
                          (!endDate || transactionDate <= endDate);
      const categoryMatch = selectedCategory === 'all' || 
                           transaction.category === selectedCategory;
      return dateInRange && categoryMatch;
    });
  };

  const getCategoryData = (): CategoryData[] => {
    const filteredTransactions = filterTransactions().filter(t => t.type === 'expense');
    const categoryTotals: Record<string, number> = {};
    
    filteredTransactions.forEach(transaction => {
      categoryTotals[transaction.category] = 
        (categoryTotals[transaction.category] || 0) + Math.abs(transaction.amount);
    });

    const totalAmount = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);
    
    return Object.entries(categoryTotals).map(([category, amount], index) => ({
      category,
      amount,
      percentage: (amount / totalAmount) * 100,
      color: CHART_COLORS[index % CHART_COLORS.length]
    }));
  };

  const getMonthlyData = (): MonthlyData[] => {
    const filteredTransactions = filterTransactions();
    const monthlyTotals: Record<string, { income: number; expenses: number }> = {};

    filteredTransactions.forEach(transaction => {
      const monthKey = new Date(transaction.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short'
      });
      
      if (!monthlyTotals[monthKey]) {
        monthlyTotals[monthKey] = { income: 0, expenses: 0 };
      }

      if (transaction.type === 'income') {
        monthlyTotals[monthKey].income += transaction.amount;
      } else {
        monthlyTotals[monthKey].expenses += Math.abs(transaction.amount);
      }
    });

    return Object.entries(monthlyTotals).map(([month, data]) => ({
      month,
      income: data.income,
      expenses: data.expenses,
      net: data.income - data.expenses
    })).sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
  };

  const getIncomeVsExpenses = () => {
    const filteredTransactions = filterTransactions();
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    return [
      { name: 'Income', value: income, color: '#4caf50' },
      { name: 'Expenses', value: expenses, color: '#f44336' }
    ];
  };

  const categories = Array.from(new Set(transactions.map(t => t.category)));
  const categoryData = getCategoryData();
  const monthlyData = getMonthlyData();
  const incomeVsExpenses = getIncomeVsExpenses();

  return (
    // <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Typography variant="h4" gutterBottom>
          Financial Reports & Analytics
        </Typography>

        <Paper sx={{ mb: 3, p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Report Filters
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Period</InputLabel>
                <Select
                  value={reportPeriod}
                  onChange={(e) => setReportPeriod(e.target.value)}
                  label="Period"
                >
                  <MenuItem value="week">This Week</MenuItem>
                  <MenuItem value="month">This Month</MenuItem>
                  <MenuItem value="quarter">This Quarter</MenuItem>
                  <MenuItem value="year">This Year</MenuItem>
                  <MenuItem value="custom">Custom Range</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <TextField
                type="date"
                label="Start Date"
                value={startDate?.toISOString().split('T')[0] || ''}
                onChange={(e) => setStartDate(new Date(e.target.value))}
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <TextField
                type="date"
                label="End Date"
                value={endDate?.toISOString().split('T')[0] || ''}
                onChange={(e) => setEndDate(new Date(e.target.value))}
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  label="Category"
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  {categories.map(category => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <Button variant="contained" fullWidth>
                Generate Report
              </Button>
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab label="Category Breakdown" />
            <Tab label="Monthly Trends" />
            <Tab label="Income vs Expenses" />
            <Tab label="Summary" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" gutterBottom>
                  Expenses by Category
                </Typography>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="amount"
                      label={({ name, percentage }) => `${name} ${percentage.toFixed(1)}%`}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Category Details
                </Typography>
                {categoryData.map((category, index) => (
                  <Card key={category.category} sx={{ mb: 1 }} variant="outlined">
                    <CardContent sx={{ py: 1 }}>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box display="flex" alignItems="center">
                          <Box
                            width={16}
                            height={16}
                            borderRadius="50%"
                            bgcolor={category.color}
                            mr={1}
                          />
                          <Typography variant="body2">
                            {category.category}
                          </Typography>
                        </Box>
                        <Typography variant="body2" fontWeight="bold">
                          ${category.amount.toLocaleString()}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Paper sx={{ p: 3, height: 500 }}>
            <Typography variant="h6" gutterBottom>
              Monthly Income vs Expenses Trend
            </Typography>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `$${value.toLocaleString()}`} />
                <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="income" 
                  stroke="#4caf50" 
                  strokeWidth={3}
                  name="Income"
                />
                <Line 
                  type="monotone" 
                  dataKey="expenses" 
                  stroke="#f44336" 
                  strokeWidth={3}
                  name="Expenses"
                />
                <Line 
                  type="monotone" 
                  dataKey="net" 
                  stroke="#2196f3" 
                  strokeWidth={3}
                  strokeDasharray="5 5"
                  name="Net Income"
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" gutterBottom>
                  Income vs Expenses
                </Typography>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incomeVsExpenses}
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: $${(value || 0).toLocaleString()}`}
                    >
                      {incomeVsExpenses.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" gutterBottom>
                  Monthly Comparison
                </Typography>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `$${value.toLocaleString()}`} />
                    <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                    <Legend />
                    <Bar dataKey="income" fill="#4caf50" name="Income" />
                    <Bar dataKey="expenses" fill="#f44336" name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Financial Summary
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Total Income
                    </Typography>
                    <Typography variant="h5" color="success.main">
                      ${incomeVsExpenses.find(i => i.name === 'Income')?.value.toLocaleString() || '0'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Total Expenses
                    </Typography>
                    <Typography variant="h5" color="error.main">
                      ${incomeVsExpenses.find(i => i.name === 'Expenses')?.value.toLocaleString() || '0'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="textSecondary">
                      Net Income
                    </Typography>
                    <Typography 
                      variant="h5" 
                      color={
                        (incomeVsExpenses.find(i => i.name === 'Income')?.value || 0) - 
                        (incomeVsExpenses.find(i => i.name === 'Expenses')?.value || 0) >= 0 
                          ? 'success.main' 
                          : 'error.main'
                      }
                    >
                      ${(
                        (incomeVsExpenses.find(i => i.name === 'Income')?.value || 0) - 
                        (incomeVsExpenses.find(i => i.name === 'Expenses')?.value || 0)
                      ).toLocaleString()}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Top Spending Categories
                </Typography>
                {categoryData.slice(0, 5).map((category, index) => (
                  <Box key={category.category} sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2">
                        {index + 1}. {category.category}
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        ${category.amount.toLocaleString()}
                      </Typography>
                    </Box>
                    <Box sx={{ width: '100%', backgroundColor: 'grey.200', borderRadius: 1, overflow: 'hidden' }}>
                      <Box
                        sx={{
                          width: `${category.percentage}%`,
                          height: 4,
                          backgroundColor: category.color,
                        }}
                      />
                    </Box>
                  </Box>
                ))}
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>
      </Box>
    // </LocalizationProvider>
  );
};