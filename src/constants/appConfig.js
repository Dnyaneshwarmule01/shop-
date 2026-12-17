export const APP_CONFIG = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'Shop Management System',
  CURRENCY_CODE: 'INR',
  CURRENCY_SYMBOL: '₹',
  LOCALE: 'en-IN',
  DEFAULT_LOW_STOCK_THRESHOLD: 10,
  USE_MOCK_DATA: import.meta.env.VITE_USE_MOCK_DATA !== 'false',
};
