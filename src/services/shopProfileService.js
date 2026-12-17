import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';
import { SHOP_PROFILE } from '../data/shopProfile';

const STORAGE_KEY = 'shop_profile';

export const shopProfileService = {
  async get() {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : SHOP_PROFILE;
    }
    const { data } = await apiClient.get('/shop-profile');
    return data;
  },

  saveMock(profile) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    }
  },
};
