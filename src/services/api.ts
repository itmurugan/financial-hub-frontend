import axios from 'axios';
import { Transaction, UploadedFile, DashboardStats, Category } from '../types';
import { mockTransactions, mockCategories, generateMockDashboardStats } from '../utils/testData';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
const USE_MOCK_DATA = process.env.NODE_ENV === 'development';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000,
});

let mockTransactionStorage = [...mockTransactions];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const transactionApi = {
  getAll: async (): Promise<Transaction[]> => {
    if (USE_MOCK_DATA) {
      await delay(500);
      return [...mockTransactionStorage];
    }
    try {
      const response = await apiClient.get('/transactions');
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock data');
      await delay(500);
      return [...mockTransactionStorage];
    }
  },

  getById: async (id: string): Promise<Transaction> => {
    if (USE_MOCK_DATA) {
      await delay(300);
      const transaction = mockTransactionStorage.find(t => t.id === id);
      if (!transaction) throw new Error('Transaction not found');
      return transaction;
    }
    try {
      const response = await apiClient.get(`/transactions/${id}`);
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock data');
      const transaction = mockTransactionStorage.find(t => t.id === id);
      if (!transaction) throw new Error('Transaction not found');
      return transaction;
    }
  },

  create: async (transaction: Omit<Transaction, 'id'>): Promise<Transaction> => {
    if (USE_MOCK_DATA) {
      await delay(400);
      const newTransaction: Transaction = {
        ...transaction,
        id: String(Date.now()),
      };
      mockTransactionStorage.unshift(newTransaction);
      return newTransaction;
    }
    try {
      const response = await apiClient.post('/transactions', transaction);
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock data');
      const newTransaction: Transaction = {
        ...transaction,
        id: String(Date.now()),
      };
      mockTransactionStorage.unshift(newTransaction);
      return newTransaction;
    }
  },

  update: async (id: string, transaction: Partial<Transaction>): Promise<Transaction> => {
    if (USE_MOCK_DATA) {
      await delay(400);
      const index = mockTransactionStorage.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Transaction not found');
      mockTransactionStorage[index] = { ...mockTransactionStorage[index], ...transaction };
      return mockTransactionStorage[index];
    }
    try {
      const response = await apiClient.put(`/transactions/${id}`, transaction);
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock data');
      const index = mockTransactionStorage.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Transaction not found');
      mockTransactionStorage[index] = { ...mockTransactionStorage[index], ...transaction };
      return mockTransactionStorage[index];
    }
  },

  delete: async (id: string): Promise<void> => {
    if (USE_MOCK_DATA) {
      await delay(300);
      const index = mockTransactionStorage.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Transaction not found');
      mockTransactionStorage.splice(index, 1);
      return;
    }
    try {
      await apiClient.delete(`/transactions/${id}`);
    } catch (error) {
      console.warn('Backend not available, using mock data');
      const index = mockTransactionStorage.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Transaction not found');
      mockTransactionStorage.splice(index, 1);
    }
  },

  getByDateRange: async (startDate: string, endDate: string): Promise<Transaction[]> => {
    const response = await apiClient.get(`/transactions/date-range`, {
      params: { startDate, endDate }
    });
    return response.data;
  },

  getByCategory: async (category: string): Promise<Transaction[]> => {
    const response = await apiClient.get(`/transactions/category/${category}`);
    return response.data;
  }
};

export const uploadApi = {
  uploadFile: async (file: File): Promise<UploadedFile> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getUploadStatus: async (uploadId: string): Promise<UploadedFile> => {
    const response = await apiClient.get(`/upload/${uploadId}`);
    return response.data;
  },

  processFile: async (uploadId: string): Promise<Transaction[]> => {
    const response = await apiClient.post(`/upload/${uploadId}/process`);
    return response.data;
  },

  getAllUploads: async (): Promise<UploadedFile[]> => {
    const response = await apiClient.get('/upload');
    return response.data;
  }
};

export const dashboardApi = {
  getStats: async (startDate?: string, endDate?: string): Promise<DashboardStats> => {
    if (USE_MOCK_DATA) {
      await delay(600);
      return generateMockDashboardStats();
    }
    try {
      const response = await apiClient.get('/dashboard/stats', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock data');
      await delay(600);
      return generateMockDashboardStats();
    }
  },

  getCategoryBreakdown: async (startDate?: string, endDate?: string) => {
    const response = await apiClient.get('/dashboard/categories', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  getMonthlyTrends: async (months: number = 12) => {
    const response = await apiClient.get('/dashboard/trends', {
      params: { months }
    });
    return response.data;
  }
};

export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await apiClient.get('/categories');
    return response.data;
  },

  create: async (category: Omit<Category, 'id'>): Promise<Category> => {
    const response = await apiClient.post('/categories', category);
    return response.data;
  },

  update: async (id: string, category: Partial<Category>): Promise<Category> => {
    const response = await apiClient.put(`/categories/${id}`, category);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/categories/${id}`);
  }
};

export const aiApi = {
  categorizeTransaction: async (description: string): Promise<{ category: string; confidence: number }> => {
    const response = await apiClient.post('/ai/categorize', { description });
    return response.data;
  },

  extractTransactions: async (fileId: string): Promise<Transaction[]> => {
    const response = await apiClient.post('/ai/extract', { fileId });
    return response.data;
  },

  suggestCategories: async (transactions: Transaction[]): Promise<{ [key: string]: string }> => {
    const response = await apiClient.post('/ai/suggest-categories', { transactions });
    return response.data;
  }
};