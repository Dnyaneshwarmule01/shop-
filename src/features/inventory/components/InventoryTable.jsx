import { Eye, Pencil, Trash2, Minus, Plus } from 'lucide-react';
import { Table } from '../../../components/ui/Table';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatCurrency } from '../../../utils/formatters';
import { getStockStatus, getQuantityStep, formatQuantity } from '../utils/inventoryHelpers';

const COLUMNS = [
  { key: 'product', label: 'Product' },
  { key: 'category', label: 'Category' },
  { key: 'purchasePrice', label: 'Purchase Price' },
  { key: 'sellingPrice', label: 'Selling Price' },
  { key: 'quantity', label: 'Stock Qty' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions', className: 'text-right' },
];

export function InventoryTable({
  products = [],
  onView,
  onEdit,
  onDelete,
  onAdjustQuantity,
}) {
  return (
    <Table
      columns={COLUMNS}
      data={products}
      emptyMessage="No products match your current search or filter criteria."
      renderMobileCard={(product) => {
        const status = getStockStatus(product);

        return (
          <div key={product.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">{product.name}</p>
                <p className="text-xs text-slate-500">
                  {product.id} • {product.category}
                </p>
              </div>
              <StatusBadge status={status} />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
              <div>
                <span className="text-slate-500">Purchase:</span>{' '}
                <span className="font-medium text-slate-800">
                  {formatCurrency(product.purchasePrice)}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Selling:</span>{' '}
                <span className="font-semibold text-slate-900">
                  {formatCurrency(product.sellingPrice)}
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAdjustQuantity(product, -getQuantityStep(product))}
                  disabled={Number(product.quantity) <= 0}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Decrease stock for ${product.name}`}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-semibold text-slate-900">
                  {formatQuantity(product.quantity, product)}
                </span>
                <button
                  type="button"
                  onClick={() => onAdjustQuantity(product, getQuantityStep(product))}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                  aria-label={`Increase stock for ${product.name}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onView(product)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  aria-label={`View ${product.name}`}
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(product)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                  aria-label={`Edit ${product.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(product)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
                  aria-label={`Delete ${product.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      }}
      renderRow={(product) => {
        const status = getStockStatus(product);

        return (
          <tr key={product.id} className="hover:bg-slate-50/70">
            <td className="px-4 py-3">
              <div className="font-medium text-slate-900">{product.name}</div>
              <div className="text-xs text-slate-500">{product.id}</div>
            </td>

            <td className="px-4 py-3 text-slate-600">{product.category}</td>

            <td className="px-4 py-3 text-slate-700">
              {formatCurrency(product.purchasePrice)}
            </td>

            <td className="px-4 py-3 font-medium text-slate-900">
              {formatCurrency(product.sellingPrice)}
            </td>

            <td className="px-4 py-3">
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onAdjustQuantity(product, -getQuantityStep(product))}
                  disabled={Number(product.quantity) <= 0}
                  className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Decrease stock for ${product.name}`}
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-[2.25rem] text-center font-semibold text-slate-900">
                  {formatQuantity(product.quantity, product)}
                </span>
                <button
                  type="button"
                  onClick={() => onAdjustQuantity(product, getQuantityStep(product))}
                  className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100"
                  aria-label={`Increase stock for ${product.name}`}
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                Alert ≤ {product.lowStockThreshold} {product.saleType === 'weight' ? 'kg' : 'pcs'}
              </div>
            </td>

            <td className="px-4 py-3">
              <StatusBadge status={status} />
            </td>

            <td className="px-4 py-3">
              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => onView(product)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  title="View details"
                  aria-label={`View ${product.name}`}
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(product)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                  title="Edit product"
                  aria-label={`Edit ${product.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(product)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                  title="Delete product"
                  aria-label={`Delete ${product.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </td>
          </tr>
        );
      }}
    />
  );
}
