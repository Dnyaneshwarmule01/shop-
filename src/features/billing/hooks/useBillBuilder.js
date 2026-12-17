import { useState, useMemo, useCallback } from 'react';
import { useInventory } from '../../../context/InventoryContext';
import { useBilling } from '../../../context/BillingContext';
import { calculateBillTotals } from '../../../utils/billingCalculations';
import {
  generateBillId,
  generateBillNumber,
  validateBillBuilder,
} from '../utils/billingHelpers';

export function useBillBuilder() {
  const { products } = useInventory();
  const { bills, createBill } = useBilling();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [items, setItems] = useState([]);
  const [discountType, setDiscountType] = useState('percent');
  const [discountValue, setDiscountValue] = useState('0');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const productStockMap = useMemo(() => {
    const map = new Map();
    products.forEach((product) => {
      map.set(product.id, Number(product.quantity) || 0);
    });
    return map;
  }, [products]);

  const totals = useMemo(
    () => calculateBillTotals(items, discountType, discountValue),
    [items, discountType, discountValue]
  );

  const clearError = useCallback((field) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }, []);

  const addProductToBill = useCallback(
    (product, requestedQuantity = 1) => {
      const availableStock = Number(product.quantity) || 0;
      const isWeight = product.saleType === 'weight';
      const parsedQuantity = Number(requestedQuantity);
      if (
        availableStock <= 0 ||
        !Number.isFinite(parsedQuantity) ||
        parsedQuantity <= 0 ||
        (!isWeight && !Number.isInteger(parsedQuantity)) ||
        parsedQuantity > availableStock
      ) {
        return false;
      }

      const quantity = isWeight ? Number(parsedQuantity.toFixed(3)) : parsedQuantity;
      const existing = items.find((item) => item.productId === product.id);
      if (existing && existing.quantity + quantity > availableStock) {
        return false;
      }

      setItems((prev) => {
        const existingItem = prev.find((item) => item.productId === product.id);
        if (existingItem) {
          return prev.map((item) =>
            item.productId === product.id
              ? {
                  ...item,
                  quantity: isWeight
                    ? Number((item.quantity + quantity).toFixed(3))
                    : item.quantity + quantity,
                }
              : item
          );
        }

        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            sellingPrice: Number(product.sellingPrice) || 0,
            saleType: isWeight ? 'weight' : 'piece',
            weightUnit: isWeight ? 'kg' : '',
            quantity,
          },
        ];
      });
      clearError('items');
      return true;
    },
    [clearError, items]
  );

  const updateItemQuantity = useCallback(
    (productId, nextQuantity) => {
      const maxStock = productStockMap.get(productId) ?? 0;
      const parsed = Number(nextQuantity);
      if (Number.isNaN(parsed)) return;
      setItems((prev) => {
        const current = prev.find((item) => item.productId === productId);
        const isWeight = current?.saleType === 'weight';
        const min = isWeight ? 0.001 : 1;
        const clamped = isWeight
          ? Math.max(min, Math.min(parsed, maxStock))
          : Math.max(1, Math.min(Math.floor(parsed), Math.max(1, maxStock)));
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Number(clamped.toFixed(isWeight ? 3 : 0)) }
            : item
        );
      });
    },
    [productStockMap]
  );

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const resetBill = useCallback(() => {
    setCustomerName('');
    setCustomerPhone('');
    setItems([]);
    setDiscountType('percent');
    setDiscountValue('0');
    setErrors({});
  }, []);

  const buildDraftBill = useCallback(() => {
    return {
      id: generateBillId(bills),
      billNumber: generateBillNumber(bills),
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: customerPhone.trim(),
      items,
      discountType,
      discountValue: Number(discountValue) || 0,
      ...totals,
      createdAt: new Date().toISOString(),
    };
  }, [bills, customerName, customerPhone, items, discountType, discountValue, totals]);

  const submitBill = useCallback(async () => {
    const validationErrors = validateBillBuilder({
      customerName,
      customerPhone,
      items,
      discountValue,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return null;
    }

    setSaving(true);
    try {
      const payload = buildDraftBill();
      const saved = await createBill(payload);
      resetBill();
      return saved;
    } finally {
      setSaving(false);
    }
  }, [customerName, customerPhone, items, discountValue, buildDraftBill, createBill, resetBill]);

  return {
    customerName,
    setCustomerName: (value) => {
      setCustomerName(value);
      clearError('customerName');
    },
    customerPhone,
    setCustomerPhone: (value) => {
      setCustomerPhone(value);
      clearError('customerPhone');
    },
    items,
    discountType,
    setDiscountType,
    discountValue,
    setDiscountValue: (value) => {
      setDiscountValue(value);
      clearError('discountValue');
    },
    totals,
    errors,
    saving,
    productStockMap,
    addProductToBill,
    updateItemQuantity,
    removeItem,
    resetBill,
    buildDraftBill,
    submitBill,
  };
}
