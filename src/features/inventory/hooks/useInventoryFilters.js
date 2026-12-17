import { useMemo, useState, useCallback } from 'react';
import { useDebounce } from '../../../hooks/useDebounce';
import { STOCK_STATUS } from '../../../constants/status';
import { getStockStatus, isLowOrOutOfStock } from '../utils/inventoryHelpers';

export function useInventoryFilters(products = []) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockFilter, setStockFilter] = useState('ALL');

  const debouncedSearch = useDebounce(searchQuery.trim().toLowerCase(), 200);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        !debouncedSearch ||
        product.name.toLowerCase().includes(debouncedSearch) ||
        product.id.toLowerCase().includes(debouncedSearch) ||
        product.category.toLowerCase().includes(debouncedSearch);

      const matchesCategory = categoryFilter === 'ALL' || product.category === categoryFilter;

      const status = getStockStatus(product);
      const matchesStock = stockFilter === 'ALL' || status === stockFilter;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, debouncedSearch, categoryFilter, stockFilter]);

  const lowStockProducts = useMemo(
    () => products.filter((product) => isLowOrOutOfStock(product)),
    [products]
  );

  const summary = useMemo(() => {
    return products.reduce(
      (acc, product) => {
        const qty = Number(product.quantity) || 0;
        const status = getStockStatus(product);
        acc.totalProducts += 1;
        acc.totalUnits += qty;
        acc.inventoryValue += qty * (Number(product.purchasePrice) || 0);
        if (status === STOCK_STATUS.LOW_STOCK) acc.lowStockCount += 1;
        if (status === STOCK_STATUS.OUT_OF_STOCK) acc.outOfStockCount += 1;
        return acc;
      },
      {
        totalProducts: 0,
        totalUnits: 0,
        inventoryValue: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
      }
    );
  }, [products]);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setStockFilter('ALL');
  }, []);

  const hasActiveFilters =
    searchQuery.trim() !== '' || categoryFilter !== 'ALL' || stockFilter !== 'ALL';

  return {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    stockFilter,
    setStockFilter,
    filteredProducts,
    lowStockProducts,
    summary,
    resetFilters,
    hasActiveFilters,
  };
}
