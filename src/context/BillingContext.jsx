import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { billingService } from '../services/billingService';
import { useInventory } from './InventoryContext';

const BillingContext = createContext(null);

export function BillingProvider({ children }) {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { deductStock } = useInventory();

  useEffect(() => {
    let active = true;
    billingService
      .getAll()
      .then((data) => {
        if (active) {
          setBills(data);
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

  const createBill = useCallback(
    async (billPayload) => {
      const savedBill = await billingService.create(billPayload);
      setBills((prev) => [savedBill, ...prev]);
      deductStock(savedBill.items || []);
      return savedBill;
    },
    [deductStock]
  );

  return (
    <BillingContext.Provider
      value={{
        bills,
        loading,
        error,
        createBill,
      }}
    >
      {children}
    </BillingContext.Provider>
  );
}

export function useBilling() {
  const context = useContext(BillingContext);
  if (!context) {
    throw new Error('useBilling must be used within a BillingProvider');
  }
  return context;
}
