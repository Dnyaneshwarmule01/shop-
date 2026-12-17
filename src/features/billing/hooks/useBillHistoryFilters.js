import { useMemo, useState } from 'react';
import { useDebounce } from '../../../hooks/useDebounce';

export function useBillHistoryFilters(bills = []) {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery.trim().toLowerCase(), 200);

  const filteredBills = useMemo(() => {
    return bills.filter((bill) => {
      if (!debouncedSearch) return true;
      return (
        String(bill.billNumber || '').toLowerCase().includes(debouncedSearch) ||
        String(bill.customerName || '').toLowerCase().includes(debouncedSearch) ||
        String(bill.customerPhone || '').toLowerCase().includes(debouncedSearch)
      );
    });
  }, [bills, debouncedSearch]);

  const summary = useMemo(() => {
    return bills.reduce(
      (acc, bill) => {
        acc.totalBills += 1;
        acc.totalRevenue += Number(bill.grandTotal) || 0;
        acc.totalDiscounts += Number(bill.discountAmount) || 0;
        return acc;
      },
      { totalBills: 0, totalRevenue: 0, totalDiscounts: 0 }
    );
  }, [bills]);

  return {
    searchQuery,
    setSearchQuery,
    filteredBills,
    summary,
  };
}
