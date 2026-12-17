export const APP_CONFIG = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'Shop Management System',
  CURRENCY_CODE: import.meta.env.VITE_CURRENCY_CODE || '',
  CURRENCY_SYMBOL: import.meta.env.VITE_CURRENCY_SYMBOL || '',
  LOCALE: import.meta.env.VITE_LOCALE || 'en-US',
  DEFAULT_LOW_STOCK_THRESHOLD: Number(import.meta.env.VITE_DEFAULT_LOW_STOCK_THRESHOLD || 0),
  USE_MOCK_DATA: import.meta.env.VITE_USE_MOCK_DATA !== 'false',
};
