import { useMemo, useState } from 'react';
import { Search, Plus, PackagePlus } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency } from '../../../utils/formatters';

export function BillItemSelector({ products = [], cartItems = [], onAddProduct }) {
  const [search, setSearch] = useState('');
  const [selectedWeightProductId, setSelectedWeightProductId] = useState(null);
  const [weightQuantity, setWeightQuantity] = useState('');

  const cartQtyMap = useMemo(() => {
    const map = new Map();
    cartItems.forEach((item) => {
      map.set(item.productId, Number(item.quantity) || 0);
    });
    return map;
  }, [cartItems]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.id.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
      );
    });
  }, [products, search]);

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <PackagePlus className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">Select Products from Inventory</h2>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
        {filteredProducts.length === 0 ? (
          <p className="col-span-full py-6 text-center text-sm text-slate-500">
            No matching inventory products found.
          </p>
        ) : (
          filteredProducts.map((product) => {
            const inCart = cartQtyMap.get(product.id) || 0;
            const remaining = Math.max(0, Number(product.quantity) - inCart);
            const outOfStock = Number(product.quantity) <= 0;
            const maxedOut = remaining <= 0;
            const isWeight = product.saleType === 'weight';
            const isWeightSelected = selectedWeightProductId === product.id;
            const requestedWeight = Number(weightQuantity);
            const roundedWeight = Number(requestedWeight.toFixed(3));
            const validWeight =
              Number.isFinite(requestedWeight) &&
              requestedWeight > 0 &&
              requestedWeight <= remaining &&
              roundedWeight > 0 &&
              Math.abs(requestedWeight - roundedWeight) < 0.0000001;

            return (
              <div
                key={product.id}
                className="rounded-lg border border-slate-200 p-3 hover:border-slate-300"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{product.name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(product.sellingPrice)} / {isWeight ? 'kg' : 'pc'}
                      </span>
                      <span>•</span>
                      {outOfStock ? (
                        <Badge variant="danger">Out of Stock</Badge>
                      ) : (
                        <span>{remaining} {isWeight ? 'kg' : 'pcs'} available</span>
                      )}
                    </div>
                  </div>

                  {isWeight ? (
                    <Button
                      size="sm"
                      variant={maxedOut ? 'secondary' : 'primary'}
                      disabled={maxedOut}
                      onClick={() => {
                        setSelectedWeightProductId(isWeightSelected ? null : product.id);
                        setWeightQuantity('');
                      }}
                    >
                      {isWeightSelected ? 'Cancel' : 'Select'}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant={maxedOut ? 'secondary' : 'primary'}
                      disabled={maxedOut}
                      onClick={() => onAddProduct(product)}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </Button>
                  )}
                </div>

                {isWeightSelected && (
                  <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-end">
                    <div className="flex-1 space-y-1">
                      <label
                        htmlFor={`weight-quantity-${product.id}`}
                        className="block text-xs font-medium text-slate-700"
                      >
                        Quantity to sell (kg)
                      </label>
                      <input
                        id={`weight-quantity-${product.id}`}
                        type="number"
                        inputMode="decimal"
                        min="0.001"
                        max={remaining}
                        step="0.001"
                        value={weightQuantity}
                        onChange={(event) => setWeightQuantity(event.target.value)}
                        placeholder={`Up to ${remaining} kg`}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                      <p className="text-xs text-slate-500">
                        Rate: {formatCurrency(product.sellingPrice)} per kg
                        {validWeight
                          ? ` · Amount: ${formatCurrency(roundedWeight * Number(product.sellingPrice))}`
                          : ''}
                      </p>
                      {requestedWeight > remaining && (
                        <p role="alert" className="text-xs text-red-600">
                          Quantity exceeds available stock ({remaining} kg).
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      disabled={!validWeight}
                      onClick={() => {
                        if (onAddProduct(product, roundedWeight)) {
                          setSelectedWeightProductId(null);
                          setWeightQuantity('');
                        }
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add to bill
                    </Button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
