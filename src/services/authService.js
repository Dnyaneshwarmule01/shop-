import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';

export const authService = {
  async login(credentials) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const savedUser = JSON.parse(localStorage.getItem('shop_user') || 'null');
      return {
        user: {
          id: 'USR-001',
          name: 'Shop Admin',
          email: credentials.email,
          role: 'Owner',
          ...(savedUser || {}),
          email: credentials.email,
        },
        token: 'mock-jwt-token',
      };
    }

    const { data } = await apiClient.post('/auth/login', credentials);
    return data;
  },

  async updateProfile(profile, shopProfile) {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const currentUser = JSON.parse(localStorage.getItem('shop_user') || '{}');
      const updatedUser = { ...currentUser, ...profile };
      localStorage.setItem('shop_user', JSON.stringify(updatedUser));
      if (shopProfile) {
        localStorage.setItem('shop_profile', JSON.stringify(shopProfile));
        return { user: updatedUser, shopProfile };
      }
      return updatedUser;
    }
    const { data } = await apiClient.put(
      '/auth/profile',
      shopProfile ? { ...profile, shopProfile } : profile
    );
    return data;
  },
};
