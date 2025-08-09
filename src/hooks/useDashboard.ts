import { useState, useEffect } from 'react';
import { DashboardStats } from '../types';
import { dashboardApi } from '../services/api';

export const useDashboard = (startDate?: string, endDate?: string) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await dashboardApi.getStats(startDate, endDate);
      setStats(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch dashboard stats');
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [startDate, endDate]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats
  };
};