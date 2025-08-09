import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Card,
  CardContent
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Assessment
} from '@mui/icons-material';
import { useDashboard } from '../../hooks/useDashboard';
import { CategoryBreakdownChart } from './CategoryBreakdownChart';
import { MonthlyTrendsChart } from './MonthlyTrendsChart';
import { StatCard } from './StatCard';

interface DashboardProps {
  startDate?: string;
  endDate?: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ startDate, endDate }) => {
  const { stats, loading, error } = useDashboard(startDate, endDate);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (!stats) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>No data available</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Financial Overview
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Income"
            value={stats.totalIncome}
            icon={<TrendingUp />}
            color="#4caf50"
            isCurrency
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Expenses"
            value={stats.totalExpenses}
            icon={<TrendingDown />}
            color="#f44336"
            isCurrency
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Net Income"
            value={stats.netIncome}
            icon={<AccountBalance />}
            color={stats.netIncome >= 0 ? "#4caf50" : "#f44336"}
            isCurrency
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Categories"
            value={stats.categoryBreakdown.length}
            icon={<Assessment />}
            color="#2196f3"
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '400px' }}>
            <Typography variant="h6" gutterBottom>
              Spending by Category
            </Typography>
            <CategoryBreakdownChart data={stats.categoryBreakdown} />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '400px' }}>
            <Typography variant="h6" gutterBottom>
              Monthly Trends
            </Typography>
            <MonthlyTrendsChart data={stats.monthlyTrends} />
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity Summary
            </Typography>
            <Grid container spacing={2}>
              {stats.categoryBreakdown.slice(0, 6).map((category) => (
                <Grid item xs={12} sm={6} md={4} key={category.category}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Typography variant="body2" color="textSecondary">
                          {category.category}
                        </Typography>
                        <Box
                          width={16}
                          height={16}
                          borderRadius="50%"
                          bgcolor={category.color}
                        />
                      </Box>
                      <Typography variant="h6">
                        ${category.amount.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {category.percentage.toFixed(1)}% of total
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};