/**
 * Calculates subtotal, discount amount, and grand total for a bill.
 * Supports percentage ('percent') or flat currency ('flat') discount.
 */
export function calculateBillTotals(items = [], discountType = 'percent', discountValue = 0) {
  const subtotal = items.reduce((sum, item) => {
    const price = Number(item.sellingPrice) || 0;
    const qty = Number(item.quantity) || 0;
    return sum + price * qty;
  }, 0);

  const rawDiscount = Math.max(0, Number(discountValue) || 0);
  let discountAmount =
    discountType === 'percent' ? (subtotal * Math.min(rawDiscount, 100)) / 100 : rawDiscount;

  discountAmount = Math.min(discountAmount, subtotal);
  const grandTotal = Math.max(0, subtotal - discountAmount);

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  };
}
