import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';
import { INITIAL_BILLS } from '../data/billingData';
import { createMockItem, readMockCollection } from './mockStorage';

const STORAGE_KEY = 'shop_mock_bills';

export const billingService = {
  async getAll() {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return readMockCollection(STORAGE_KEY, INITIAL_BILLS);
    }
    const { data } = await apiClient.get('/bills');
    return data;
  },

  async create(bill) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return createMockItem(STORAGE_KEY, INITIAL_BILLS, bill);
    }
    const { data } = await apiClient.post('/bills', bill);
    return data;
  },
};
