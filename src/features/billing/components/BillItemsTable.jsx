import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { formatCurrency } from '../../../utils/formatters';

export function BillItemsTable({
  items = [],
  productStockMap,
  onUpdateQuantity,
  onRemoveItem,
  error,
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">Bill Items ({items.length})</h2>
        </div>
        {error && <p className="text-xs font-medium text-red-600">{error}</p>}
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
          No products added yet. Select products from the catalog above.
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {items.map((item) => {
              const maxStock = productStockMap?.get(item.productId) ?? item.quantity;
              const lineTotal = (Number(item.sellingPrice) || 0) * (Number(item.quantity) || 0);
              const isWeight = item.saleType === 'weight';
              const step = isWeight ? 0.25 : 1;
              const min = isWeight ? 0.001 : 1;

              return (
                <div key={item.productId} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(item.sellingPrice)} / {isWeight ? 'kg' : 'pc'} • Stock:{' '}
                        {maxStock} {isWeight ? 'kg' : 'pcs'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.quantity - step)}
                        disabled={item.quantity <= min}
                        className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label={`Decrease quantity for ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="number"
                        min={min}
                        step={step}
                        max={maxStock}
                        value={item.quantity}
                        onChange={(e) => onUpdateQuantity(item.productId, e.target.value)}
                        className="w-12 rounded border border-slate-300 py-1 text-center text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
                        aria-label={`Quantity for ${item.name}`}
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.quantity + step)}
                        disabled={item.quantity >= maxStock}
                        className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label={`Increase quantity for ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-slate-900">
                      {formatCurrency(lineTotal)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">Product</th>
                  <th className="px-3 py-2.5">Price</th>
                  <th className="px-3 py-2.5">Quantity</th>
                  <th className="px-3 py-2.5 text-right">Line Total</th>
                  <th className="px-3 py-2.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => {
                  const maxStock = productStockMap?.get(item.productId) ?? item.quantity;
                  const isWeight = item.saleType === 'weight';
                  const step = isWeight ? 0.25 : 1;
                  const min = isWeight ? 0.001 : 1;
                  const lineTotal =
                    (Number(item.sellingPrice) || 0) * (Number(item.quantity) || 0);

                  return (
                    <tr key={item.productId}>
                      <td className="px-3 py-3">
                        <p className="font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.productId} • Stock: {maxStock} {isWeight ? 'kg' : 'pcs'}
                        </p>
                      </td>

                      <td className="px-3 py-3 text-slate-700">
                        {formatCurrency(item.sellingPrice)} / {isWeight ? 'kg' : 'pc'}
                      </td>

                      <td className="px-3 py-3">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.productId, item.quantity - step)}
                            disabled={item.quantity <= min}
                            className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={`Decrease quantity for ${item.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <input
                            type="number"
                            min={min}
                            step={step}
                            max={maxStock}
                            value={item.quantity}
                            onChange={(e) => onUpdateQuantity(item.productId, e.target.value)}
                            className="w-14 rounded border border-slate-300 py-1 text-center text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
                            aria-label={`Quantity for ${item.name}`}
                          />
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.productId, item.quantity + step)}
                            disabled={item.quantity >= maxStock}
                            className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={`Increase quantity for ${item.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right font-semibold text-slate-900">
                        {formatCurrency(lineTotal)}
                      </td>

                      <td className="px-3 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Remove item"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}
