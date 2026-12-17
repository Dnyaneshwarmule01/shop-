import { AuthProvider } from './AuthContext';
import { InventoryProvider } from './InventoryContext';
import { StaffProvider } from './StaffContext';
import { BillingProvider } from './BillingContext';
import { ShopProfileProvider } from './ShopProfileContext';

function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ShopProfileProvider>
        <InventoryProvider>
          <StaffProvider>
            <BillingProvider>{children}</BillingProvider>
          </StaffProvider>
        </InventoryProvider>
      </ShopProfileProvider>
    </AuthProvider>
  );
}

export default AppProviders;
