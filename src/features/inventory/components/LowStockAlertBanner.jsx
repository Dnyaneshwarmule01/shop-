import { AlertTriangle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { STOCK_STATUS } from '../../../constants/status';

export function LowStockAlertBanner({ lowStockProducts = [], onFilterLowStock }) {
  if (lowStockProducts.length === 0) return null;

  const previewNames = lowStockProducts
    .slice(0, 3)
    .map((item) => `${item.name} (${item.quantity} ${item.saleType === 'weight' ? 'kg' : 'pcs'} left)`)
    .join(', ');

  const remaining = lowStockProducts.length - 3;

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg bg-amber-100 p-2 text-amber-700">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-amber-900">
            Low Stock Alert: {lowStockProducts.length} product
            {lowStockProducts.length > 1 ? 's' : ''} need restocking
          </p>
          <p className="mt-0.5 text-xs text-amber-800">
            {previewNames}
            {remaining > 0 ? ` and ${remaining} more` : ''}.
          </p>
        </div>
      </div>

      {onFilterLowStock && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onFilterLowStock(STOCK_STATUS.LOW_STOCK)}
          className="shrink-0 border-amber-300 text-amber-900 hover:bg-amber-100"
        >
          View Low Stock
        </Button>
      )}
    </div>
  );
}
