import { useMemo, useState, useCallback } from 'react';
import { useDebounce } from '../../../hooks/useDebounce';
import { STAFF_STATUS } from '../../../constants/status';

export function useStaffFilters(staffList = []) {
  const [searchQuery, setSearchQuery] = useState('');
  const [designationFilter, setDesignationFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const debouncedSearch = useDebounce(searchQuery.trim().toLowerCase(), 200);

  const filteredStaff = useMemo(() => {
    return staffList.filter((emp) => {
      const matchesSearch =
        !debouncedSearch ||
        emp.name.toLowerCase().includes(debouncedSearch) ||
        emp.id.toLowerCase().includes(debouncedSearch) ||
        emp.phone.toLowerCase().includes(debouncedSearch) ||
        (emp.email && emp.email.toLowerCase().includes(debouncedSearch));

      const matchesDesignation =
        designationFilter === 'ALL' || emp.designation === designationFilter;

      const matchesStatus = statusFilter === 'ALL' || emp.status === statusFilter;

      return matchesSearch && matchesDesignation && matchesStatus;
    });
  }, [staffList, debouncedSearch, designationFilter, statusFilter]);

  const summary = useMemo(() => {
    return staffList.reduce(
      (acc, emp) => {
        acc.totalStaff += 1;
        if (emp.status === STAFF_STATUS.ACTIVE) {
          acc.activeCount += 1;
          acc.activeSalaryTotal += Number(emp.salary) || 0;
        } else {
          acc.inactiveCount += 1;
        }
        return acc;
      },
      {
        totalStaff: 0,
        activeCount: 0,
        inactiveCount: 0,
        activeSalaryTotal: 0,
      }
    );
  }, [staffList]);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setDesignationFilter('ALL');
    setStatusFilter('ALL');
  }, []);

  const hasActiveFilters =
    searchQuery.trim() !== '' || designationFilter !== 'ALL' || statusFilter !== 'ALL';

  return {
    searchQuery,
    setSearchQuery,
    designationFilter,
    setDesignationFilter,
    statusFilter,
    setStatusFilter,
    filteredStaff,
    summary,
    resetFilters,
    hasActiveFilters,
  };
}
