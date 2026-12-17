import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';
import { INITIAL_STAFF } from '../data/staffData';
import {
  createMockItem,
  readMockCollection,
  removeMockItem,
  updateMockItem,
} from './mockStorage';

const STORAGE_KEY = 'shop_mock_staff';

export const staffService = {
  async getAll() {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return readMockCollection(STORAGE_KEY, INITIAL_STAFF);
    }
    const { data } = await apiClient.get('/staff');
    return data;
  },

  async create(employee) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return createMockItem(STORAGE_KEY, INITIAL_STAFF, employee);
    }
    const { data } = await apiClient.post('/staff', employee);
    return data;
  },

  async update(id, updates) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return updateMockItem(STORAGE_KEY, INITIAL_STAFF, id, updates);
    }
    const { data } = await apiClient.put(`/staff/${id}`, updates);
    return data;
  },

  async remove(id) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return removeMockItem(STORAGE_KEY, INITIAL_STAFF, id);
    }
    const { data } = await apiClient.delete(`/staff/${id}`);
    return data;
  },
};
