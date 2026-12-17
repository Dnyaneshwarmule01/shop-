import { Eye, CheckCircle2, RotateCcw } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { APP_CONFIG } from '../../../constants/appConfig';
import { formatCurrency } from '../../../utils/formatters';

const DISCOUNT_OPTIONS = [
  { label: 'Percentage (%)', value: 'percent' },
  { label: `Flat Amount (${APP_CONFIG.CURRENCY_SYMBOL})`, value: 'flat' },
];

export function BillSummaryPanel({
  discountType,
  onDiscountTypeChange,
  discountValue,
  onDiscountValueChange,
  totals,
  hasItems,
  saving,
  error,
  onPreview,
  onSubmit,
  onReset,
}) {
  return (
    <Card className="p-4 sm:p-5 lg:sticky lg:top-20">
      <h2 className="text-sm font-semibold text-slate-900">Bill Summary</h2>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <Select
          id="discount-type"
          label="Discount Type"
          value={discountType}
          onChange={(e) => onDiscountTypeChange(e.target.value)}
          options={DISCOUNT_OPTIONS}
        />
        <Input
          id="discount-value"
          label={
            discountType === 'percent'
              ? 'Discount (%)'
              : `Discount (${APP_CONFIG.CURRENCY_SYMBOL})`
          }
          type="number"
          min="0"
          max={discountType === 'percent' ? '100' : undefined}
          step="0.01"
          value={discountValue}
          onChange={(e) => onDiscountValueChange(e.target.value)}
          error={error}
        />
      </div>

      <dl className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
        <div className="flex items-center justify-between text-slate-600">
          <dt>Subtotal</dt>
          <dd className="font-medium text-slate-900">{formatCurrency(totals.subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between text-slate-600">
          <dt>Discount</dt>
          <dd className="font-medium text-emerald-700">
            -{formatCurrency(totals.discountAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
          <dt>Grand Total</dt>
          <dd>{formatCurrency(totals.grandTotal)}</dd>
        </div>
      </dl>

      <div className="mt-5 space-y-2.5">
        <Button
          variant="primary"
          className="w-full"
          disabled={!hasItems || saving}
          onClick={onSubmit}
        >
          <CheckCircle2 className="h-4 w-4" />
          {saving ? 'Generating Bill...' : 'Generate & Save Bill'}
        </Button>

        <Button
          variant="secondary"
          className="w-full"
          disabled={!hasItems}
          onClick={onPreview}
        >
          <Eye className="h-4 w-4" />
          Preview Invoice
        </Button>

        <Button
          variant="ghost"
          className="w-full"
          disabled={!hasItems || saving}
          onClick={onReset}
        >
          <RotateCcw className="h-4 w-4" />
          Clear Draft
        </Button>
      </div>
    </Card>
  );
}
