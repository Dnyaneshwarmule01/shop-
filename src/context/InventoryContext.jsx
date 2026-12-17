import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { inventoryService } from '../services/inventoryService';
import { categoryService } from '../services/categoryService';

const InventoryContext = createContext(null);

export function InventoryProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([inventoryService.getAll(), categoryService.getAll()])
      .then(([productData, categoryData]) => {
        if (active) {
          setProducts(productData);
          setCategories(categoryData);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const addCategory = useCallback(async (name) => {
    const created = await categoryService.create(name);
    setCategories((prev) => [...prev, created].sort((a, b) => a.localeCompare(b)));
    return created;
  }, []);

  const deleteCategory = useCallback(
    async (name) => {
      const normalizedName = name.toLowerCase();
      if (
        products.some(
          (product) => String(product.category).toLowerCase() === normalizedName
        )
      ) {
        throw new Error('Move all products to another category before deleting this category.');
      }

      const deleted = await categoryService.remove(name);
      setCategories((prev) =>
        prev.filter((category) => category.toLowerCase() !== deleted.toLowerCase())
      );
      return deleted;
    },
    [products]
  );

  const addProduct = useCallback(async (product) => {
    const created = await inventoryService.create(product);
    setProducts((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === created.id);
      if (existingIndex >= 0) {
        return prev.map((item, index) => (index === existingIndex ? created : item));
      }
      return [created, ...prev];
    });
    return created;
  }, []);

  const updateProduct = useCallback(async (id, updates) => {
    const updated = await inventoryService.update(id, updates);
    setProducts((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
    return updated;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    await inventoryService.remove(id);
    setProducts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const deductStock = useCallback((soldItems) => {
    inventoryService.deductMockStock(soldItems);
    setProducts((prev) =>
      prev.map((product) => {
        const match = soldItems.find((item) => item.productId === product.id);
        if (!match) return product;
        return {
          ...product,
          quantity: product.saleType === 'weight'
            ? Number(Math.max(0, Number(product.quantity) - Number(match.quantity)).toFixed(3))
            : Math.max(0, Number(product.quantity) - Number(match.quantity)),
        };
      })
    );
  }, []);

  return (
    <InventoryContext.Provider
      value={{
        products,
        categories,
        loading,
        error,
        addCategory,
        deleteCategory,
        addProduct,
        updateProduct,
        deleteProduct,
        deductStock,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
}
