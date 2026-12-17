import { isNonNegativeNumber, isRequired, isValidPhone } from '../../../utils/validators';

/**
 * Generates sequential invoice numbers like INV-2026-0002.
 */
export function generateBillNumber(existingBills = []) {
  const year = new Date().getFullYear();
  const maxSeq = existingBills.reduce((max, bill) => {
    const match = String(bill.billNumber || '').match(/INV-\d{4}-(\d+)/i);
    const num = match ? Number(match[1]) : 0;
    return num > max ? num : max;
  }, 0);

  return `INV-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

export function generateBillId(existingBills = []) {
  const year = new Date().getFullYear();
  const maxSeq = existingBills.reduce((max, bill) => {
    const match = String(bill.id || '').match(/BILL-\d{4}-(\d+)/i);
    const num = match ? Number(match[1]) : 0;
    return num > max ? num : max;
  }, 0);

  return `BILL-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

export function validateBillBuilder({ customerName, customerPhone, items, discountValue }) {
  const errors = {};

  if (!isRequired(customerName)) {
    errors.customerName = 'Customer name is required (or enter "Walk-in Customer").';
  }

  if (isRequired(customerPhone) && !isValidPhone(customerPhone)) {
    errors.customerPhone = 'Enter a valid customer phone number.';
  }

  if (!items || items.length === 0) {
    errors.items = 'Add at least one product to the bill.';
  }

  if (!isNonNegativeNumber(discountValue)) {
    errors.discountValue = 'Discount cannot be negative.';
  }

  return errors;
}
