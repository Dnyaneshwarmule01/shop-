import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatCurrency } from '../../../utils/formatters';
import { getStockStatus } from '../utils/inventoryHelpers';

export function ProductDetailModal({ isOpen, onClose, product, onEdit }) {
  if (!product) return null;

  const status = getStockStatus(product);
  const unitMargin = (Number(product.sellingPrice) || 0) - (Number(product.purchasePrice) || 0);
  const stockCostValue = (Number(product.quantity) || 0) * (Number(product.purchasePrice) || 0);
  const stockRetailValue = (Number(product.quantity) || 0) * (Number(product.sellingPrice) || 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Product Details" maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">{product.id}</p>
            <h4 className="text-lg font-semibold text-slate-900">{product.name}</h4>
            <p className="text-sm text-slate-600">{product.category}</p>
          </div>
          <StatusBadge status={status} />
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Purchase Price</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {formatCurrency(product.purchasePrice)}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Selling Price</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {formatCurrency(product.sellingPrice)}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Available Stock</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {product.saleType === 'weight'
                ? `${Number(product.quantity) || 0} kg`
                : `${Math.floor(Number(product.quantity) || 0)} pcs`}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Low-Stock Threshold</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {product.lowStockThreshold} units
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Profit / Unit</dt>
            <dd
              className={`mt-1 font-semibold ${
                unitMargin >= 0 ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {formatCurrency(unitMargin)}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Stock Value (Cost / Retail)</dt>
            <dd className="mt-1 text-xs font-semibold text-slate-900">
              {formatCurrency(stockCostValue)} / {formatCurrency(stockRetailValue)}
            </dd>
          </div>
        </dl>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={() => {
              onClose();
              onEdit(product);
            }}
          >
            Edit Product
          </Button>
        </div>
      </div>
    </Modal>
  );
}
