import { useState } from 'react';
import { Plus, Tag, Trash2, Package, Boxes, AlertTriangle, Ban } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useInventory } from '../context/InventoryContext';
import { useModal } from '../hooks/useModal';
import { formatCurrency } from '../utils/formatters';
import {
  LowStockAlertBanner,
  InventoryFilters,
  InventoryTable,
  InventoryFormModal,
  ProductDetailModal,
  CategoryFormModal,
  useInventoryFilters,
  generateProductId,
} from '../features/inventory';

function InventoryPage() {
  const {
    products,
    categories,
    loading,
    addCategory,
    deleteCategory,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useInventory();

  const {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    stockFilter,
    setStockFilter,
    filteredProducts,
    lowStockProducts,
    summary,
    resetFilters,
    hasActiveFilters,
  } = useInventoryFilters(products);

  const formModal = useModal();
  const categoryModal = useModal();
  const categoryDeleteDialog = useModal();
  const detailModal = useModal();
  const deleteDialog = useModal();
  const [categoryDeleteError, setCategoryDeleteError] = useState('');
  const [isDeletingCategory, setIsDeletingCategory] = useState(false);

  const handleSaveProduct = async (payload) => {
    if (formModal.selectedItem) {
      await updateProduct(formModal.selectedItem.id, payload);
    } else {
      const newProduct = {
        id: generateProductId(products),
        ...payload,
      };
      await addProduct(newProduct);
    }
  };

  const handleAdjustQuantity = async (product, delta) => {
    const nextQuantity = Math.max(0, Number(product.quantity) + Number(delta));
    await updateProduct(product.id, { quantity: nextQuantity });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.selectedItem) return;
    await deleteProduct(deleteDialog.selectedItem.id);
    deleteDialog.closeModal();
  };

  const openCategoryDeleteDialog = (category) => {
    setCategoryDeleteError('');
    categoryDeleteDialog.openModal(category);
  };

  const closeCategoryDeleteDialog = () => {
    setCategoryDeleteError('');
    categoryDeleteDialog.closeModal();
  };

  const handleConfirmDeleteCategory = async () => {
    const category = categoryDeleteDialog.selectedItem;
    if (!category) return;

    setIsDeletingCategory(true);
    setCategoryDeleteError('');
    try {
      await deleteCategory(category);
      if (categoryFilter === category) {
        setCategoryFilter('ALL');
      }
      closeCategoryDeleteDialog();
    } catch (error) {
      setCategoryDeleteError(error.message || 'Unable to delete category.');
    } finally {
      setIsDeletingCategory(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Inventory Management"
        description="Manage products, categories, pricing, stock quantities, and low-stock alerts."
        actions={
          <Button onClick={() => formModal.openModal(null)}>
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={summary.totalProducts}
          subtitle={`Stock cost: ${formatCurrency(summary.inventoryValue)}`}
          icon={Package}
          tone="blue"
        />
        <StatCard
          title="Total Units"
          value={summary.totalUnits}
          subtitle="Available across categories"
          icon={Boxes}
          tone="emerald"
        />
        <StatCard
          title="Low Stock"
          value={summary.lowStockCount}
          subtitle="At or below threshold"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          title="Out of Stock"
          value={summary.outOfStockCount}
          subtitle="Zero units remaining"
          icon={Ban}
          tone="slate"
        />
      </div>

      <LowStockAlertBanner
        lowStockProducts={lowStockProducts}
        onFilterLowStock={(status) => setStockFilter(status)}
      />

      <InventoryFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categories={categories}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        stockFilter={stockFilter}
        onStockChange={setStockFilter}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
      />

      <Card className="mb-5 p-4">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Categories</h2>
            <p className="mt-1 text-sm text-slate-500">
              Add categories or delete unused ones. Move products before deleting a category in use.
            </p>
          </div>
          <Button variant="secondary" onClick={() => categoryModal.openModal()}>
            <Tag className="h-4 w-4" />
            Add Category
          </Button>
        </div>
        {loading ? (
          <p className="py-3 text-sm text-slate-500">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="py-3 text-sm text-slate-500">No categories yet. Add one to get started.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const productCount = products.filter(
                (product) => product.category.toLowerCase() === category.toLowerCase()
              ).length;
              return (
                <div
                  key={category}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{category}</p>
                    <p className="text-xs text-slate-500">
                      {productCount > 0
                        ? `${productCount} product${productCount === 1 ? '' : 's'} assigned`
                        : 'No products assigned'}
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={productCount > 0}
                    title={
                      productCount > 0
                        ? 'Move products to another category before deleting.'
                        : 'Delete category'
                    }
                    onClick={() => openCategoryDeleteDialog(category)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading inventory...
        </div>
      ) : (
        <InventoryTable
          products={filteredProducts}
          onView={(product) => detailModal.openModal(product)}
          onEdit={(product) => formModal.openModal(product)}
          onDelete={(product) => deleteDialog.openModal(product)}
          onAdjustQuantity={handleAdjustQuantity}
        />
      )}

      <InventoryFormModal
        isOpen={formModal.isOpen}
        onClose={formModal.closeModal}
        initialProduct={formModal.selectedItem}
        onSave={handleSaveProduct}
        categories={categories}
      />

      <CategoryFormModal
        isOpen={categoryModal.isOpen}
        onClose={categoryModal.closeModal}
        onSave={addCategory}
      />

      <ConfirmDialog
        isOpen={categoryDeleteDialog.isOpen}
        onClose={closeCategoryDeleteDialog}
        onConfirm={handleConfirmDeleteCategory}
        title="Delete Category"
        message={
          categoryDeleteError ||
          `Delete "${categoryDeleteDialog.selectedItem || ''}"? This category cannot be deleted while products are assigned to it.`
        }
        confirmLabel={isDeletingCategory ? 'Deleting...' : 'Delete'}
        confirmDisabled={isDeletingCategory}
      />

      <ProductDetailModal
        isOpen={detailModal.isOpen}
        onClose={detailModal.closeModal}
        product={detailModal.selectedItem}
        onEdit={(product) => formModal.openModal(product)}
      />

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={deleteDialog.closeModal}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        message={
          deleteDialog.selectedItem
            ? `Are you sure you want to delete "${deleteDialog.selectedItem.name}" (${deleteDialog.selectedItem.id})?`
            : 'Are you sure you want to delete this product?'
        }
        confirmLabel="Delete"
      />
    </div>
  );
}

export default InventoryPage;
