import { APP_CONFIG } from '../constants/appConfig';

/**
 * Formats a numeric value into localized currency string.
 */
export function formatCurrency(amount) {
  const numericAmount = Number(amount) || 0;
  const options = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  };
  const formattedAmount = new Intl.NumberFormat(APP_CONFIG.LOCALE, {
    ...options,
    ...(APP_CONFIG.CURRENCY_CODE
      ? { style: 'currency', currency: APP_CONFIG.CURRENCY_CODE }
      : {}),
  }).format(numericAmount);

  if (!APP_CONFIG.CURRENCY_CODE && APP_CONFIG.CURRENCY_SYMBOL) {
    return `${APP_CONFIG.CURRENCY_SYMBOL}${formattedAmount}`;
  }
  return formattedAmount;
}

/**
 * Formats an ISO date string into a readable short date.
 */
export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(APP_CONFIG.LOCALE, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);
}

/**
 * Formats an ISO timestamp into date + time for bill history.
 */
export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(APP_CONFIG.LOCALE, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
