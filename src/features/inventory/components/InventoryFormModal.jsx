import { useEffect, useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { APP_CONFIG } from '../../../constants/appConfig';
import { validateProductForm } from '../utils/inventoryHelpers';

const createEmptyForm = (categories) => ({
  name: '',
  category: categories[0] || '',
  saleType: 'piece',
  purchasePrice: '',
  sellingPrice: '',
  quantity: '',
  lowStockThreshold: String(APP_CONFIG.DEFAULT_LOW_STOCK_THRESHOLD),
});

export function InventoryFormModal({ isOpen, onClose, initialProduct, onSave, categories = [] }) {
  const [formValues, setFormValues] = useState(() => createEmptyForm(categories));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialProduct);

  useEffect(() => {
    if (!isOpen) return;

    if (initialProduct) {
      setFormValues({
        name: initialProduct.name || '',
        category: initialProduct.category || categories[0] || '',
        saleType: initialProduct.saleType === 'weight' ? 'weight' : 'piece',
        purchasePrice: String(initialProduct.purchasePrice ?? ''),
        sellingPrice: String(initialProduct.sellingPrice ?? ''),
        quantity: String(initialProduct.quantity ?? ''),
        lowStockThreshold: String(
          initialProduct.lowStockThreshold ?? APP_CONFIG.DEFAULT_LOW_STOCK_THRESHOLD
        ),
      });
    } else {
      setFormValues(createEmptyForm(categories));
    }
    setErrors({});
    setSubmitError('');
  }, [isOpen, initialProduct, categories]);

  const handleChange = (field) => (e) => {
    setFormValues((prev) => ({ ...prev, [field]: e.target.value }));
    setSubmitError('');
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateProductForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      await onSave({
        name: formValues.name.trim(),
        category: formValues.category,
        saleType: formValues.saleType,
        weightUnit: formValues.saleType === 'weight' ? 'kg' : '',
        purchasePrice: Number(formValues.purchasePrice),
        sellingPrice: Number(formValues.sellingPrice),
        quantity: Number(formValues.quantity),
        lowStockThreshold: Number(formValues.lowStockThreshold),
      });
      onClose();
    } catch (error) {
      setSubmitError(error.message || 'Unable to save product. Check the API and database connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Product' : 'Add New Product'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {submitError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {submitError}
          </p>
        )}
        <Input
          id="product-name"
          label="Product Name"
          placeholder="e.g., Organic Basmati Rice (5kg)"
          value={formValues.name}
          onChange={handleChange('name')}
          error={errors.name}
        />

        <Select
          id="product-category"
          label="Category"
          value={formValues.category}
          onChange={handleChange('category')}
          options={categories}
          error={errors.category}
        />

        <Select
          id="product-sale-type"
          label="Product Type"
          value={formValues.saleType}
          onChange={handleChange('saleType')}
          options={[
            { value: 'piece', label: 'Piece / Count' },
            { value: 'weight', label: 'Weight / Kilograms (kg)' },
          ]}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="purchase-price"
            label={`Purchase Price (${APP_CONFIG.CURRENCY_SYMBOL}${formValues.saleType === 'weight' ? ' / kg' : ''})`}
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={formValues.purchasePrice}
            onChange={handleChange('purchasePrice')}
            error={errors.purchasePrice}
          />
          <Input
            id="selling-price"
            label={`Selling Price (${APP_CONFIG.CURRENCY_SYMBOL}${formValues.saleType === 'weight' ? ' / kg' : ''})`}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={formValues.sellingPrice}
            onChange={handleChange('sellingPrice')}
            error={errors.sellingPrice}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="stock-quantity"
            label={formValues.saleType === 'weight' ? 'Stock Quantity (kg)' : 'Stock Quantity (pieces)'}
            type="number"
            min="0"
            step={formValues.saleType === 'weight' ? '0.001' : '1'}
            placeholder="0"
            value={formValues.quantity}
            onChange={handleChange('quantity')}
            error={errors.quantity}
          />
          <Input
            id="low-stock-threshold"
            label={formValues.saleType === 'weight'
              ? 'Low-Stock Alert Threshold (kg)'
              : 'Low-Stock Alert Threshold (pieces)'}
            type="number"
            min="0"
            step={formValues.saleType === 'weight' ? '0.001' : '1'}
            placeholder="10"
            value={formValues.lowStockThreshold}
            onChange={handleChange('lowStockThreshold')}
            error={errors.lowStockThreshold}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Update Product' : 'Add Product'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
