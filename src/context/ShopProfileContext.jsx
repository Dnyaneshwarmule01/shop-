import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { shopProfileService } from '../services/shopProfileService';
import { SHOP_PROFILE } from '../data/shopProfile';
import { useAuth } from './AuthContext';

const ShopProfileContext = createContext(null);

export function ShopProfileProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [shopProfile, setShopProfile] = useState(SHOP_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      setError(null);
      return undefined;
    }

    let active = true;
    setLoading(true);
    shopProfileService
      .get()
      .then((profile) => {
        if (active) {
          setShopProfile(profile);
          setError(null);
          setLoading(false);
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const syncShopProfile = useCallback((profile) => {
    setShopProfile(profile);
    shopProfileService.saveMock(profile);
  }, []);

  return (
    <ShopProfileContext.Provider
      value={{ shopProfile, loading, error, syncShopProfile }}
    >
      {children}
    </ShopProfileContext.Provider>
  );
}

export function useShopProfile() {
  const context = useContext(ShopProfileContext);
  if (!context) {
    throw new Error('useShopProfile must be used within a ShopProfileProvider');
  }
  return context;
}
