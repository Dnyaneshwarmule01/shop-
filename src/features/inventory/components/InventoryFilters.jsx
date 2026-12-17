import { Search, RotateCcw } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { STOCK_STATUS } from '../../../constants/status';

const STOCK_OPTIONS = [
  { label: 'All Stock Status', value: 'ALL' },
  { label: STOCK_STATUS.IN_STOCK, value: STOCK_STATUS.IN_STOCK },
  { label: STOCK_STATUS.LOW_STOCK, value: STOCK_STATUS.LOW_STOCK },
  { label: STOCK_STATUS.OUT_OF_STOCK, value: STOCK_STATUS.OUT_OF_STOCK },
];

export function InventoryFilters({
  searchQuery,
  onSearchChange,
  categories,
  categoryFilter,
  onCategoryChange,
  stockFilter,
  onStockChange,
  hasActiveFilters,
  onReset,
}) {
  const categoryOptions = [
    { label: 'All Categories', value: 'ALL' },
    ...categories.map((category) => ({ label: category, value: category })),
  ];

  return (
    <Card className="mb-5 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="sm:col-span-2 lg:col-span-5">
          <label htmlFor="inventory-search" className="mb-1.5 block text-xs font-medium text-slate-600">
            Search Products
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="inventory-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by product name, ID, or category..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="lg:col-span-3">
          <Select
            id="inventory-category-filter"
            label="Category"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            options={categoryOptions}
          />
        </div>

        <div className="lg:col-span-3">
          <Select
            id="inventory-stock-filter"
            label="Stock Status"
            value={stockFilter}
            onChange={(e) => onStockChange(e.target.value)}
            options={STOCK_OPTIONS}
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
