import { Eye, Download } from 'lucide-react';
import { Table } from '../../../components/ui/Table';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';

const COLUMNS = [
  { key: 'billNumber', label: 'Bill No.' },
  { key: 'customer', label: 'Customer' },
  { key: 'items', label: 'Items' },
  { key: 'subtotal', label: 'Subtotal' },
  { key: 'discount', label: 'Discount' },
  { key: 'grandTotal', label: 'Grand Total' },
  { key: 'date', label: 'Date' },
  { key: 'actions', label: 'Actions', className: 'text-right' },
];

export function BillHistoryTable({ bills = [], onPreview, onDownloadPdf }) {
  return (
    <Table
      columns={COLUMNS}
      data={bills}
      emptyMessage="No bills found. Create your first bill from the New Bill page."
      renderMobileCard={(bill) => {
        const totalQty = (bill.items || []).reduce(
          (sum, item) => sum + (Number(item.quantity) || 0),
          0
        );

        return (
          <div key={bill.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900">{bill.billNumber}</p>
                <p className="text-xs text-slate-500">{formatDateTime(bill.createdAt)}</p>
              </div>
              <span className="text-base font-bold text-slate-900">
                {formatCurrency(bill.grandTotal)}
              </span>
            </div>

            <div className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
              <p className="font-medium text-slate-800">{bill.customerName}</p>
              <p className="mt-0.5">
                {bill.items?.length || 0} item(s) ({totalQty} qty) • Discount:{' '}
                <span className="text-emerald-700">-{formatCurrency(bill.discountAmount)}</span>
              </p>
            </div>

            <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
              <button
                type="button"
                onClick={() => onPreview(bill)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => onDownloadPdf(bill)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
              >
                <Download className="h-3.5 w-3.5" />
                PDF
              </button>
            </div>
          </div>
        );
      }}
      renderRow={(bill) => {
        const totalQty = (bill.items || []).reduce(
          (sum, item) => sum + (Number(item.quantity) || 0),
          0
        );

        return (
          <tr key={bill.id} className="hover:bg-slate-50/70">
            <td className="px-4 py-3 font-semibold text-slate-900">{bill.billNumber}</td>

            <td className="px-4 py-3">
              <div className="font-medium text-slate-800">{bill.customerName}</div>
              <div className="text-xs text-slate-500">{bill.customerPhone || '—'}</div>
            </td>

            <td className="px-4 py-3 text-slate-600">
              {bill.items?.length || 0} item(s) ({totalQty} qty)
            </td>

            <td className="px-4 py-3 text-slate-700">{formatCurrency(bill.subtotal)}</td>

            <td className="px-4 py-3 text-emerald-700">
              -{formatCurrency(bill.discountAmount)}
            </td>

            <td className="px-4 py-3 font-semibold text-slate-900">
              {formatCurrency(bill.grandTotal)}
            </td>

            <td className="px-4 py-3 text-xs text-slate-500">
              {formatDateTime(bill.createdAt)}
            </td>

            <td className="px-4 py-3">
              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => onPreview(bill)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  title="Preview invoice"
                  aria-label={`Preview ${bill.billNumber}`}
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDownloadPdf(bill)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                  title="Download PDF"
                  aria-label={`Download PDF for ${bill.billNumber}`}
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </td>
          </tr>
        );
      }}
    />
  );
}
