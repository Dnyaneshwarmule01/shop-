import { Search, RotateCcw } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { STAFF_DESIGNATIONS } from '../../../constants/designations';
import { STAFF_STATUS } from '../../../constants/status';

const DESIGNATION_OPTIONS = [
  { label: 'All Designations', value: 'ALL' },
  ...STAFF_DESIGNATIONS.map((role) => ({ label: role, value: role })),
];

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: 'ALL' },
  { label: STAFF_STATUS.ACTIVE, value: STAFF_STATUS.ACTIVE },
  { label: STAFF_STATUS.INACTIVE, value: STAFF_STATUS.INACTIVE },
];

export function StaffFilters({
  searchQuery,
  onSearchChange,
  designationFilter,
  onDesignationChange,
  statusFilter,
  onStatusChange,
  hasActiveFilters,
  onReset,
}) {
  return (
    <Card className="mb-5 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="sm:col-span-2 lg:col-span-5">
          <label htmlFor="staff-search" className="mb-1.5 block text-xs font-medium text-slate-600">
            Search Staff
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="staff-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, employee ID, phone, or email..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="lg:col-span-3">
          <Select
            id="staff-designation-filter"
            label="Designation"
            value={designationFilter}
            onChange={(e) => onDesignationChange(e.target.value)}
            options={DESIGNATION_OPTIONS}
          />
        </div>

        <div className="lg:col-span-3">
          <Select
            id="staff-status-filter"
            label="Status"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            options={STATUS_OPTIONS}
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <Button
            variant="secondary"
            className="w-full"
            onClick={onReset}
            disabled={!hasActiveFilters}
            title="Reset filters"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="lg:hidden">Reset Filters</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
