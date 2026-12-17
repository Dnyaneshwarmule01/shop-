import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/ui/Button';
import { useInventory } from '../context/InventoryContext';
import { ROUTE_PATHS } from '../routes/routePaths';
import {
  BillCustomerForm,
  BillItemSelector,
  BillItemsTable,
  BillSummaryPanel,
  InvoicePreviewModal,
  useBillBuilder,
} from '../features/billing';

function BillingPage() {
  const { products } = useInventory();
  const {
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    items,
    discountType,
    setDiscountType,
    discountValue,
    setDiscountValue,
    totals,
    errors,
    saving,
    productStockMap,
    addProductToBill,
    updateItemQuantity,
    removeItem,
    resetBill,
    buildDraftBill,
    submitBill,
  } = useBillBuilder();

  const [previewState, setPreviewState] = useState({
    isOpen: false,
    bill: null,
    isDraft: false,
  });
  const [lastSavedBill, setLastSavedBill] = useState(null);

  const handleOpenDraftPreview = () => {
    setPreviewState({
      isOpen: true,
      bill: buildDraftBill(),
      isDraft: true,
    });
  };

  const handleSubmitBill = async () => {
    const saved = await submitBill();
    if (!saved) return;

    setLastSavedBill(saved);
    setPreviewState({
      isOpen: true,
      bill: saved,
      isDraft: false,
    });
  };

  const closePreview = () => {
    setPreviewState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <div>
      <PageHeader
        title="Create New Bill"
        description="Select inventory products, adjust quantities, calculate totals, and export invoice PDF."
        actions={
          <Link to={ROUTE_PATHS.BILL_HISTORY}>
            <Button variant="secondary">
              <History className="h-4 w-4" />
              Bill History
            </Button>
          </Link>
        }
      />

      {lastSavedBill && (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-sm text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Invoice <strong>{lastSavedBill.billNumber}</strong> saved and inventory stock updated.
            </span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              setPreviewState({ isOpen: true, bill: lastSavedBill, isDraft: false })
            }
          >
            View / Download PDF
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <BillCustomerForm
            customerName={customerName}
            onCustomerNameChange={setCustomerName}
            customerPhone={customerPhone}
            onCustomerPhoneChange={setCustomerPhone}
            errors={errors}
          />

          <BillItemSelector
            products={products}
            cartItems={items}
            onAddProduct={addProductToBill}
          />

          <BillItemsTable
            items={items}
            productStockMap={productStockMap}
            onUpdateQuantity={updateItemQuantity}
            onRemoveItem={removeItem}
            error={errors.items}
          />
        </div>

        <div className="lg:col-span-4">
          <BillSummaryPanel
            discountType={discountType}
            onDiscountTypeChange={setDiscountType}
            discountValue={discountValue}
            onDiscountValueChange={setDiscountValue}
            totals={totals}
            hasItems={items.length > 0}
            saving={saving}
            error={errors.discountValue}
            onPreview={handleOpenDraftPreview}
            onSubmit={handleSubmitBill}
            onReset={resetBill}
          />
        </div>
      </div>

      <InvoicePreviewModal
        isOpen={previewState.isOpen}
        onClose={closePreview}
        bill={previewState.bill}
        isDraft={previewState.isDraft}
      />
    </div>
  );
}

export default BillingPage;
