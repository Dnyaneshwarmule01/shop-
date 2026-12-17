import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';
import { PRODUCT_CATEGORIES } from '../constants/categories';
import { readMockCollection, writeMockCollection } from './mockStorage';

const STORAGE_KEY = 'shop_mock_categories';
const LEGACY_CATEGORIES = [
  'Groceries',
  'Beverages',
  'Snacks',
  'Dairy & Bakery',
  'Personal Care',
  'Household',
  'Electronics',
  'Stationery',
];

export const categoryService = {
  async getAll() {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const categories = readMockCollection(STORAGE_KEY, PRODUCT_CATEGORIES);
      const migrated = [
        ...categories.filter((category) => !LEGACY_CATEGORIES.includes(category)),
        ...PRODUCT_CATEGORIES,
      ].filter((category, index, list) => list.indexOf(category) === index)
        .sort((a, b) => a.localeCompare(b));
      writeMockCollection(STORAGE_KEY, migrated);
      return migrated;
    }

    const { data } = await apiClient.get('/categories');
    return data;
  },

  async create(name) {
    const normalizedName = name.trim();
    if (APP_CONFIG.USE_MOCK_DATA) {
      const categories = readMockCollection(STORAGE_KEY, PRODUCT_CATEGORIES);
      if (categories.some((category) => category.toLowerCase() === normalizedName.toLowerCase())) {
        throw new Error('Category already exists.');
      }

      const next = [...categories, normalizedName].sort((a, b) => a.localeCompare(b));
      writeMockCollection(STORAGE_KEY, next);
      return normalizedName;
    }

    const { data } = await apiClient.post('/categories', { name: normalizedName });
    return data.name;
  },

  async remove(name) {
    const normalizedName = name.trim();
    if (APP_CONFIG.USE_MOCK_DATA) {
      const categories = readMockCollection(STORAGE_KEY, PRODUCT_CATEGORIES);
      const next = categories.filter(
        (category) => category.toLowerCase() !== normalizedName.toLowerCase()
      );
      if (next.length === categories.length) {
        throw new Error('Category not found.');
      }

      writeMockCollection(STORAGE_KEY, next);
      return normalizedName;
    }

    const { data } = await apiClient.delete(`/categories/${encodeURIComponent(normalizedName)}`);
    return data.name;
  },
};
