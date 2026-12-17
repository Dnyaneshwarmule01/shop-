import { APP_CONFIG } from '../../../constants/appConfig';
import { STOCK_STATUS } from '../../../constants/status';
import { isNonNegativeNumber, isPositiveNumber, isRequired } from '../../../utils/validators';

/**
 * Determines the stock status label for a product.
 */
export function getStockStatus(product) {
  const quantity = Number(product?.quantity) || 0;
  const threshold = Number(product?.lowStockThreshold ?? APP_CONFIG.DEFAULT_LOW_STOCK_THRESHOLD);

  if (quantity <= 0) return STOCK_STATUS.OUT_OF_STOCK;
  if (quantity <= threshold) return STOCK_STATUS.LOW_STOCK;
  return STOCK_STATUS.IN_STOCK;
}

export function getSaleType(product) {
  return product?.saleType === 'weight' ? 'weight' : 'piece';
}

export function getQuantityStep(product) {
  return getSaleType(product) === 'weight' ? 0.25 : 1;
}

export function formatQuantity(quantity, product) {
  const value = Number(quantity) || 0;
  if (getSaleType(product) === 'weight') {
    return `${value.toFixed(value % 1 === 0 ? 0 : 3).replace(/\.?0+$/, '')} kg`;
  }
  return `${Math.floor(value)} pcs`;
}

/**
 * Checks whether a product needs restocking attention.
 */
export function isLowOrOutOfStock(product) {
  const status = getStockStatus(product);
  return status === STOCK_STATUS.LOW_STOCK || status === STOCK_STATUS.OUT_OF_STOCK;
}

/**
 * Generates the next sequential product ID (e.g., PRD-1005).
 */
export function generateProductId(products = []) {
  const maxNum = products.reduce((max, item) => {
    const match = String(item.id || '').match(/PRD-(\d+)/i);
    const num = match ? Number(match[1]) : 0;
    return num > max ? num : max;
  }, 1000);

  return `PRD-${maxNum + 1}`;
}

/**
 * Validates product add/edit form fields and returns an errors map.
 */
export function validateProductForm(values) {
  const errors = {};

  if (!isRequired(values.name)) {
    errors.name = 'Product name is required.';
  }

  if (!isRequired(values.category)) {
    errors.category = 'Category is required.';
  }

  if (!isNonNegativeNumber(values.purchasePrice)) {
    errors.purchasePrice = 'Purchase price must be 0 or greater.';
  }

  if (!isPositiveNumber(values.sellingPrice)) {
    errors.sellingPrice = 'Selling price must be greater than 0.';
  }

  const isWeight = values.saleType === 'weight';
  if (!isNonNegativeNumber(values.quantity) ||
      (isWeight ? Number(values.quantity) > 100000000 : !Number.isInteger(Number(values.quantity)))) {
    errors.quantity = isWeight
      ? 'Stock quantity must be a decimal value of 0 or greater.'
      : 'Stock quantity must be a whole number (0 or greater).';
  }

  if (!isNonNegativeNumber(values.lowStockThreshold) ||
      (!isWeight && !Number.isInteger(Number(values.lowStockThreshold)))) {
    errors.lowStockThreshold = isWeight
      ? 'Low-stock threshold must be 0 or greater.'
      : 'Low-stock threshold must be a whole number (0 or greater).';
  }

  return errors;
}
