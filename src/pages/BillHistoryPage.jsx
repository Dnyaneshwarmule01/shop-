import { Link } from 'react-router-dom';
import { Plus, ReceiptText, Wallet, Percent, Search } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useBilling } from '../context/BillingContext';
import { useModal } from '../hooks/useModal';
import { useShopProfile } from '../context/ShopProfileContext';
import { ROUTE_PATHS } from '../routes/routePaths';
import { formatCurrency } from '../utils/formatters';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import {
  BillHistoryTable,
  InvoicePreviewModal,
  useBillHistoryFilters,
} from '../features/billing';

function BillHistoryPage() {
  const { bills, loading } = useBilling();
  const { shopProfile } = useShopProfile();
  const { searchQuery, setSearchQuery, filteredBills, summary } = useBillHistoryFilters(bills);
  const previewModal = useModal();

  const handleDownloadPdf = (bill) => {
    generateInvoicePDF(bill, shopProfile);
  };

  return (
    <div>
      <PageHeader
        title="Bill History"
        description="Browse generated customer invoices, preview details, and download PDFs."
        actions={
          <Link to={ROUTE_PATHS.BILLING}>
            <Button>
              <Plus className="h-4 w-4" />
              New Bill
            </Button>
          </Link>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Bills"
          value={summary.totalBills}
          subtitle="Invoices generated"
          icon={ReceiptText}
          tone="blue"
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(summary.totalRevenue)}
          subtitle="Grand total collected"
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          title="Total Discounts"
          value={formatCurrency(summary.totalDiscounts)}
          subtitle="Customer savings applied"
          icon={Percent}
          tone="amber"
        />
      </div>

      <Card className="mb-5 p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by invoice number, customer name, or phone..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </Card>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading bill history...
        </div>
      ) : (
        <BillHistoryTable
          bills={filteredBills}
          onPreview={(bill) => previewModal.openModal(bill)}
          onDownloadPdf={handleDownloadPdf}
        />
      )}

      <InvoicePreviewModal
        isOpen={previewModal.isOpen}
        onClose={previewModal.closeModal}
        bill={previewModal.selectedItem}
      />
    </div>
  );
}

export default BillHistoryPage;
