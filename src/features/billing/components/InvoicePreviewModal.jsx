import { Download } from 'lucide-react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { useShopProfile } from '../../../context/ShopProfileContext';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';
import { generateInvoicePDF } from '../../../utils/pdfGenerator';

export function InvoicePreviewModal({ isOpen, onClose, bill, isDraft = false }) {
  const { shopProfile } = useShopProfile();
  if (!bill) return null;

  const handleDownload = () => {
    generateInvoicePDF(bill, shopProfile);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isDraft ? 'Invoice Preview (Draft)' : `Invoice ${bill.billNumber}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row">
          <div>
            <h4 className="text-lg font-bold text-slate-900">{shopProfile.name}</h4>
            <p className="text-xs text-slate-500">{shopProfile.address}</p>
            <p className="text-xs text-slate-500">
              {shopProfile.phone} • {shopProfile.email}
            </p>
            {shopProfile.gstin && (
              <p className="mt-0.5 text-xs text-slate-500">GSTIN: {shopProfile.gstin}</p>
            )}
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              {isDraft ? 'Draft Preview' : 'Tax Invoice'}
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">{bill.billNumber}</p>
            <p className="text-xs text-slate-500">{formatDateTime(bill.createdAt)}</p>
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 p-3 text-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Billed To</p>
          <p className="mt-1 font-semibold text-slate-900">{bill.customerName}</p>
          {bill.customerPhone && <p className="text-xs text-slate-600">{bill.customerPhone}</p>}
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2 text-left">Item</th>
                <th className="px-3 py-2 text-right">Qty</th>
                <th className="px-3 py-2 text-right">Rate</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(bill.items || []).map((item) => {
                const lineTotal = (Number(item.sellingPrice) || 0) * (Number(item.quantity) || 0);
                return (
                  <tr key={item.productId}>
                    <td className="px-3 py-2 font-medium text-slate-800">{item.name}</td>
                    <td className="px-3 py-2 text-right text-slate-600">
                      {item.quantity} {item.saleType === 'weight' ? 'kg' : 'pcs'}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-600">
                      {formatCurrency(item.sellingPrice)} / {item.saleType === 'weight' ? 'kg' : 'pc'}
                    </td>
                    <td className="px-3 py-2 text-right font-medium text-slate-900">
                      {formatCurrency(lineTotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="ml-auto max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(bill.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Discount</span>
            <span className="text-emerald-700">-{formatCurrency(bill.discountAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <span>Grand Total</span>
            <span>{formatCurrency(bill.grandTotal)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleDownload}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
}
