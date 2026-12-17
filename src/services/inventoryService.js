import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';
import { INITIAL_INVENTORY } from '../data/inventoryData';
import {
  createMockItem,
  readMockCollection,
  removeMockItem,
  updateMockItem,
  writeMockCollection,
} from './mockStorage';

const STORAGE_KEY = 'shop_mock_inventory';

/**
 * Inventory data access service.
 * Toggle VITE_USE_MOCK_DATA=false to connect directly to Express/MySQL APIs.
 */
export const inventoryService = {
  async getAll() {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return readMockCollection(STORAGE_KEY, INITIAL_INVENTORY);
    }
    const { data } = await apiClient.get('/inventory');
    return data;
  },

  async create(product) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return createMockItem(STORAGE_KEY, INITIAL_INVENTORY, product);
    }
    const { data } = await apiClient.post('/inventory', product);
    return data;
  },

  async update(id, updates) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return updateMockItem(STORAGE_KEY, INITIAL_INVENTORY, id, updates);
    }
    const { data } = await apiClient.put(`/inventory/${id}`, updates);
    return data;
  },

  async remove(id) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return removeMockItem(STORAGE_KEY, INITIAL_INVENTORY, id);
    }
    const { data } = await apiClient.delete(`/inventory/${id}`);
    return data;
  },

  deductMockStock(soldItems = []) {
    if (!APP_CONFIG.USE_MOCK_DATA) return;
    const current = readMockCollection(STORAGE_KEY, INITIAL_INVENTORY);
    const next = current.map((product) => {
      const match = soldItems.find((item) => item.productId === product.id);
      if (!match) return product;
      return {
        ...product,
        quantity: product.saleType === 'weight'
          ? Number(Math.max(0, Number(product.quantity) - Number(match.quantity)).toFixed(3))
          : Math.max(0, Number(product.quantity) - Number(match.quantity)),
      };
    });
    writeMockCollection(STORAGE_KEY, next);
  },
};
